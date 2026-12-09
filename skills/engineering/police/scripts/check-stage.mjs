#!/usr/bin/env node
// check-stage: decide where a work item stands in the UnlockPi pipeline.
//
// Usage:
//   node check-stage.mjs                 issue from the current branch name
//   node check-stage.mjs 214             issue #214 (a leading # is fine)
//   node check-stage.mjs feat/UP-221-x   issue from this branch, checked as the working branch (CI)
//   node check-stage.mjs --forms         print the issue form links only
//   add --json for machine-readable output, --repo owner/name to override the repo
//
// Exit codes: 0 GO (code edits allowed), 1 STOP (NO-ISSUE, WAIT or NEXT), 2 ERROR.
// Hooks and CI can rely on the exit code alone; humans and agents read the text.

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const CONFIG = JSON.parse(readFileSync(new URL('./pipeline.json', import.meta.url), 'utf8'));

const EXIT = { GO: 0, 'NO-ISSUE': 1, WAIT: 1, NEXT: 1, ERROR: 2 };

// ---------- pure logic (no I/O; tested in check-stage.test.mjs) ----------

/** Issue key from a branch such as `feat/UP-221-slug` or `fix/221-slug`. */
export function issueFromBranch(branch, config = CONFIG) {
  if (!branch) return null;
  const re = new RegExp(`^[a-z]+/(?:${config.branchKeyPrefix}-)?(\\d+)(?:-|$)`, 'i');
  const m = branch.match(re);
  return m ? Number(m[1]) : null;
}

export function slugify(title) {
  return title
    .replace(/^\[[^\]]*\]:?\s*/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .slice(0, 5)
    .join('-') || 'work';
}

export function formLinks(repo, config = CONFIG) {
  const base = `https://github.com/${repo}/issues/new?template=`;
  return {
    feature: base + config.forms.feature,
    bug: base + config.forms.bug,
    chore: base + config.forms.chore,
  };
}

function approverText(config) {
  return config.approvers.length
    ? config.approvers.map((a) => '@' + a).join(', ')
    : config.allowSelfApproval
      ? 'a lead'
      : 'a lead other than the issue author';
}

/** Is `label` on `issue`, applied by someone allowed to approve? */
export function approval(issue, label, config = CONFIG) {
  if (!issue.labels.includes(label)) return { ok: false, why: 'missing' };
  const events = issue.labelEvents.filter((e) => e.label === label);
  const by = events.length ? events[events.length - 1].actor : null;
  if (by && !config.allowSelfApproval && by === issue.author) return { ok: false, why: 'self', by };
  if (by && config.approvers.length && !config.approvers.includes(by)) return { ok: false, why: 'not-approver', by };
  return { ok: true, by };
}

function missingText(issue, label, gate, config) {
  const who = approverText(config);
  if (gate.why === 'self') return `${label} on #${issue.number} was applied by its author @${gate.by}; it needs ${who}`;
  if (gate.why === 'not-approver') return `${label} on #${issue.number} was applied by @${gate.by}, who isn't an approver; it needs ${who}`;
  return `${label} on #${issue.number}, from ${who}`;
}

function branchName(route, issue, config) {
  return `${config.branchPrefix[route]}/${config.branchKeyPrefix}-${issue.number}-${slugify(issue.title)}`;
}

/** Open sub-issues with no open blockers: the work that can start now. */
function frontier(parent, getIssue) {
  const open = parent.subIssues.filter((s) => s.state === 'OPEN').map((s) => getIssue(s.number));
  return open.filter((t) => t.blockedBy.every((b) => b.state !== 'OPEN') && !t.subIssues.some((s) => s.state === 'OPEN'));
}

/**
 * Decide the verdict for issue `number`.
 * ctx: { getIssue(n) -> issue|null, branch: current working branch, repo, config }
 * issue: { number, title, state, author, labels[], parent, subIssues[{number,state}], blockedBy[{number,state}], labelEvents[{label,actor}] }
 */
export function evaluate(number, ctx) {
  const config = ctx.config ?? CONFIG;
  const forms = formLinks(ctx.repo, config);
  const L = config.labels;

  if (number == null) {
    return {
      verdict: 'NO-ISSUE',
      reason: ctx.branch ? `branch "${ctx.branch}" carries no issue number` : 'no issue number given',
      next: 'Open an issue for this work with the form that fits its route, then come back with its number.',
      forms,
    };
  }

  const issue = ctx.getIssue(number);
  if (!issue) return { verdict: 'ERROR', reason: `issue #${number} not found in ${ctx.repo}` };

  const item = { number: issue.number, title: issue.title };
  const result = (verdict, extra) => ({ verdict, item, ...extra });

  // Walk up the sub-issue tree to find the proposal this issue belongs to.
  const chain = [issue];
  while (chain[chain.length - 1].parent != null && chain.length < 10) {
    const up = ctx.getIssue(chain[chain.length - 1].parent);
    if (!up) break;
    chain.push(up);
  }
  const proposalIdx = chain.findIndex((i) => i.labels.includes(L.proposal));

  if (proposalIdx >= 0) {
    const proposal = chain[proposalIdx];
    const role = proposalIdx === 0 ? 'proposal' : proposalIdx === 1 ? 'spec' : 'ticket';
    return evaluateFeature({ issue, role, proposal, spec: role === 'proposal' ? null : chain[proposalIdx - 1] }, ctx, config, result);
  }

  const route = issue.labels.includes(L.bug) ? 'bug' : issue.labels.includes(L.chore) ? 'chore' : null;
  if (!route) {
    return result('WAIT', {
      route: null,
      stage: 'unrouted',
      missing: [`a route label on #${issue.number} (${L.proposal}, ${L.bug} or ${L.chore}), from ${approverText(config)}`],
      next: 'Get the issue routed, or open it again through the form that fits.',
      forms,
    });
  }
  return evaluateLight({ issue, route }, ctx, config, result);
}

function evaluateFeature({ issue, role, proposal, spec }, ctx, config, result) {
  const L = config.labels;
  const base = { route: 'feature', role };

  if (proposal.state !== 'OPEN') return result('WAIT', { ...base, stage: 'closed', missing: [`proposal #${proposal.number} is closed`], next: 'Reopen it or start a new proposal.' });

  const gP = approval(proposal, L.proposalApproved, config);
  if (!gP.ok) return result('WAIT', { ...base, stage: 'proposal', missing: [missingText(proposal, L.proposalApproved, gP, config)], next: 'Nothing to code yet: the proposal is waiting for approval.' });

  const gG = approval(proposal, L.grillingDone, config);
  if (!gG.ok) {
    if (gG.why !== 'missing') return result('WAIT', { ...base, stage: 'grilling', missing: [missingText(proposal, L.grillingDone, gG, config)], next: 'Grilling is waiting for sign-off.' });
    return result('NEXT', { ...base, stage: 'grilling', next: `/grill-with-docs #${proposal.number} in a fresh session. When it ends, post the summary as a comment on #${proposal.number} and ask a lead for ${L.grillingDone}.` });
  }

  const openSpec = proposal.subIssues.find((s) => s.state === 'OPEN');
  const specIssue = spec ?? (openSpec ? ctx.getIssue(openSpec.number) : null);
  if (!specIssue) return result('NEXT', { ...base, stage: 'spec', next: `/to-spec #${proposal.number} in a fresh session; publish the spec as a sub-issue of #${proposal.number}.` });

  const gS = approval(specIssue, L.specApproved, config);
  if (!gS.ok) return result('WAIT', { ...base, stage: 'spec', missing: [missingText(specIssue, L.specApproved, gS, config)], next: `Spec #${specIssue.number} is waiting for approval.` });

  if (!specIssue.subIssues.length) return result('NEXT', { ...base, stage: 'tickets', next: `/to-tickets #${specIssue.number} in a fresh session; publish each ticket as a sub-issue of #${specIssue.number}.` });

  const gT = approval(specIssue, L.ticketsApproved, config);
  if (!gT.ok) return result('WAIT', { ...base, stage: 'tickets', missing: [missingText(specIssue, L.ticketsApproved, gT, config)], next: `The tickets under #${specIssue.number} are waiting for approval.` });

  const pickNext = (parent) => {
    const ready = frontier(parent, ctx.getIssue);
    if (!ready.length) {
      const anyOpen = parent.subIssues.some((s) => s.state === 'OPEN');
      return anyOpen
        ? { stage: 'implementation', next: `Every open ticket under #${parent.number} is blocked; finish its blockers first.` }
        : { stage: 'review', next: `Every ticket under #${parent.number} is closed. Close #${proposal.number} once the PRs are merged.` };
    }
    const t = ready[0];
    return {
      stage: 'implementation',
      next: `/implement #${t.number} in a fresh session, on branch ${branchName('feature', t, config)} from ${config.baseBranch}.`,
      ready: ready.map((r) => r.number),
    };
  };

  if (role !== 'ticket') return result('NEXT', { ...base, ...pickNext(specIssue) });

  // A ticket.
  if (issue.state !== 'OPEN') return result('NEXT', { ...base, ...pickNext(specIssue), reason: `ticket #${issue.number} is closed` });
  if (issue.subIssues.some((s) => s.state === 'OPEN')) return result('NEXT', { ...base, ...pickNext(issue), reason: `ticket #${issue.number} was split into sub-issues` });

  const openBlockers = issue.blockedBy.filter((b) => b.state === 'OPEN');
  if (openBlockers.length) return result('WAIT', { ...base, stage: 'implementation', missing: openBlockers.map((b) => `blocker #${b.number} to close`), next: `Ticket #${issue.number} starts once its blockers are done.` });

  return onBranch(issue, 'feature', { ...base, stage: 'implementation' }, ctx, config, result, `/implement #${issue.number} if this session isn't already running it.`);
}

function evaluateLight({ issue, route }, ctx, config, result) {
  const base = { route, role: route };
  if (issue.state !== 'OPEN') return result('WAIT', { ...base, stage: 'closed', missing: [`#${issue.number} is closed`], next: 'Reopen it or open a new issue.' });

  for (const label of config.lightRouteRequires) {
    const g = approval(issue, label, config);
    if (!g.ok) return result('WAIT', { ...base, stage: 'triage', missing: [missingText(issue, label, g, config)], next: 'Nothing to code yet: the issue is waiting for triage.' });
  }

  const work = route === 'bug'
    ? 'Diagnose with the diagnosing-bugs skill, then fix.'
    : 'Write a two-to-three line plan (what, why, which files), then make the change.';
  return onBranch(issue, route, { ...base, stage: 'implementation' }, ctx, config, result, work);
}

/** Code edits are allowed only on the branch that carries this issue's number. */
function onBranch(issue, route, base, ctx, config, result, work) {
  const review = `Then /code-review in a fresh session, and a PR to ${config.baseBranch} with "Closes #${issue.number}".`;
  if (issueFromBranch(ctx.branch, config) === issue.number) {
    return result('GO', { ...base, next: `${work} ${review}` });
  }
  return result('NEXT', {
    ...base,
    reason: ctx.branch ? `current branch "${ctx.branch}" isn't this issue's branch` : 'not on a branch',
    next: `Switch to branch ${branchName(route, issue, config)} (from ${config.baseBranch}), then run the checkpoint again.`,
  });
}

// ---------- output ----------

export function render(r) {
  const lines = r.verdict ? [`verdict: ${r.verdict}`] : [];
  if (r.item) lines.push(`item:    #${r.item.number} ${r.item.title}`);
  if (r.route !== undefined) lines.push(`route:   ${r.route ?? 'none'}${r.role && r.role !== r.route ? ` (${r.role})` : ''}`);
  if (r.stage) lines.push(`stage:   ${r.stage}`);
  if (r.reason) lines.push(`reason:  ${r.reason}`);
  for (const m of r.missing ?? []) lines.push(`missing: ${m}`);
  if (r.next) lines.push(`next:    ${r.next}`);
  if (r.ready?.length > 1) lines.push(`ready:   ${r.ready.map((n) => '#' + n).join(', ')}`);
  if (r.forms) for (const [k, v] of Object.entries(r.forms)) lines.push(`form:    ${k.padEnd(8)}${v}`);
  return lines.join('\n');
}

// ---------- GitHub I/O ----------

function gh(args) {
  try {
    return execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (e) {
    if (e.code === 'ENOENT') throw new Error('gh (GitHub CLI) is not installed: https://cli.github.com');
    const msg = (e.stderr || e.message || '').toString().trim();
    if (/auth login|not logged in|authentication/i.test(msg)) throw new Error('gh is not signed in: run `gh auth login`');
    throw new Error(msg.split('\n')[0] || 'gh failed');
  }
}

function currentBranch() {
  try {
    return execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() || null;
  } catch {
    return null;
  }
}

const QUERY = `query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){issue(number:$n){
  number title state author{login} labels(first:50){nodes{name}} parent{number}
  subIssues(first:50){nodes{number state}} blockedBy(first:20){nodes{number state}}
  timelineItems(last:100,itemTypes:[LABELED_EVENT]){nodes{... on LabeledEvent{actor{login} label{name}}}}}}}`;

function fetcher(repo) {
  const [owner, name] = repo.split('/');
  const cache = new Map();
  return (n) => {
    if (cache.has(n)) return cache.get(n);
    const raw = JSON.parse(gh(['api', 'graphql', '-f', `query=${QUERY}`, '-F', `o=${owner}`, '-F', `r=${name}`, '-F', `n=${n}`]));
    const i = raw.data?.repository?.issue;
    const issue = i && {
      number: i.number,
      title: i.title,
      state: i.state,
      author: i.author?.login ?? null,
      labels: i.labels.nodes.map((l) => l.name),
      parent: i.parent?.number ?? null,
      subIssues: i.subIssues.nodes,
      blockedBy: i.blockedBy.nodes,
      labelEvents: i.timelineItems.nodes.filter((e) => e.label).map((e) => ({ label: e.label.name, actor: e.actor?.login ?? null })),
    };
    cache.set(n, issue ?? null);
    return issue ?? null;
  };
}

function main(argv) {
  const json = argv.includes('--json');
  const formsOnly = argv.includes('--forms');
  const repoIdx = argv.indexOf('--repo');
  const repoArg = repoIdx >= 0 ? argv[repoIdx + 1] : null;
  const positional = argv.filter((a, i) => !a.startsWith('--') && (repoIdx < 0 || i !== repoIdx + 1));
  const target = positional[0] ?? null;

  let r;
  try {
    const repo = repoArg ?? gh(['repo', 'view', '--json', 'nameWithOwner', '-q', '.nameWithOwner']);
    if (formsOnly) {
      r = { verdict: 'FORMS', forms: formLinks(repo) };
    } else {
      const isIssue = target != null && /^#?\d+$/.test(target);
      const branch = isIssue || target == null ? currentBranch() : target;
      const number = isIssue ? Number(target.replace('#', '')) : issueFromBranch(branch);
      r = evaluate(number, { getIssue: fetcher(repo), branch, repo });
    }
  } catch (e) {
    r = { verdict: 'ERROR', reason: e.message };
  }

  const text = r.verdict === 'FORMS' ? render({ forms: r.forms }) : render(r);
  process.stdout.write((json ? JSON.stringify(r, null, 2) : text) + '\n');
  process.exitCode = r.verdict === 'FORMS' ? 0 : EXIT[r.verdict];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
