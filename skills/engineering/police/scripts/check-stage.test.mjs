// Run: node --test skills/workflow/police/scripts/check-stage.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, issueFromBranch, approval, CONFIG } from './check-stage.mjs';

const REPO = 'unlock-pi/app.unlockpi.ai-webapp';

/** Build an issue; `approved` lists labels applied by the lead. */
function issue(number, { title = `Issue ${number}`, state = 'OPEN', author = 'dev', labels = [], approved = [], parent = null, subIssues = [], blockedBy = [], labelEvents } = {}) {
  return {
    number, title, state, author, parent, subIssues, blockedBy,
    labels: [...labels, ...approved],
    labelEvents: labelEvents ?? approved.map((label) => ({ label, actor: 'lead' })),
  };
}

function ctx(issues, branch = 'dev', config = CONFIG) {
  const byNumber = new Map(issues.map((i) => [i.number, i]));
  return { getIssue: (n) => byNumber.get(n) ?? null, branch, repo: REPO, config };
}

const L = CONFIG.labels;
const sub = (number, state = 'OPEN') => ({ number, state });

// A fully approved feature tree: proposal #214 → spec #220 → tickets #221, #222 (#222 blocked by #221).
function approvedFeature() {
  return [
    issue(214, { title: '[Proposal]: Bookmarks', labels: [L.proposal], approved: [L.proposalApproved, L.grillingDone], subIssues: [sub(220)] }),
    issue(220, { title: 'Spec: Bookmarks', parent: 214, approved: [L.specApproved, L.ticketsApproved], subIssues: [sub(221), sub(222)] }),
    issue(221, { title: 'Add bookmark button', parent: 220 }),
    issue(222, { title: 'Bookmarks page', parent: 220, blockedBy: [sub(221)] }),
  ];
}

test('branch parsing', () => {
  assert.equal(issueFromBranch('feat/UP-221-add-bookmark'), 221);
  assert.equal(issueFromBranch('fix/158-login'), 158);
  assert.equal(issueFromBranch('dev'), null);
  assert.equal(issueFromBranch('1--STAGE_FEATURE'), null);
  assert.equal(issueFromBranch(null), null);
});

test('(b) no issue: NO-ISSUE with all three form links', () => {
  const r = evaluate(null, ctx([], 'dev'));
  assert.equal(r.verdict, 'NO-ISSUE');
  assert.match(r.forms.feature, /template=proposal\.yml$/);
  assert.match(r.forms.bug, /template=bug\.yml$/);
  assert.match(r.forms.chore, /template=chore\.yml$/);
});

test('(c) unapproved proposal: WAIT on proposal:approved', () => {
  const r = evaluate(214, ctx([issue(214, { labels: [L.proposal] })]));
  assert.equal(r.verdict, 'WAIT');
  assert.equal(r.stage, 'proposal');
  assert.match(r.missing[0], /proposal:approved on #214/);
});

test('self-applied approval does not count', () => {
  const p = issue(214, { labels: [L.proposal, L.proposalApproved], labelEvents: [{ label: L.proposalApproved, actor: 'dev' }] });
  assert.equal(approval(p, L.proposalApproved).why, 'self');
  assert.equal(evaluate(214, ctx([p])).verdict, 'WAIT');
});

test('approver list is enforced when set', () => {
  const config = { ...CONFIG, approvers: ['cto'] };
  const p = issue(214, { labels: [L.proposal], approved: [L.proposalApproved] });
  const r = evaluate(214, ctx([p], 'dev', config));
  assert.equal(r.verdict, 'WAIT');
  assert.match(r.missing[0], /isn't an approver.*@cto/);
});

test('approved proposal, not grilled: NEXT /grill-with-docs', () => {
  const r = evaluate(214, ctx([issue(214, { labels: [L.proposal], approved: [L.proposalApproved] })]));
  assert.equal(r.verdict, 'NEXT');
  assert.match(r.next, /^\/grill-with-docs #214/);
});

test('grilled, no spec: NEXT /to-spec as sub-issue', () => {
  const r = evaluate(214, ctx([issue(214, { labels: [L.proposal], approved: [L.proposalApproved, L.grillingDone] })]));
  assert.equal(r.verdict, 'NEXT');
  assert.match(r.next, /^\/to-spec #214.*sub-issue of #214/);
});

test('spec not approved: WAIT on spec:approved', () => {
  const issues = [
    issue(214, { labels: [L.proposal], approved: [L.proposalApproved, L.grillingDone], subIssues: [sub(220)] }),
    issue(220, { parent: 214 }),
  ];
  const r = evaluate(214, ctx(issues));
  assert.equal(r.verdict, 'WAIT');
  assert.match(r.missing[0], /spec:approved on #220/);
});

test('spec approved, no tickets: NEXT /to-tickets', () => {
  const issues = [
    issue(214, { labels: [L.proposal], approved: [L.proposalApproved, L.grillingDone], subIssues: [sub(220)] }),
    issue(220, { parent: 214, approved: [L.specApproved] }),
  ];
  assert.match(evaluate(220, ctx(issues)).next, /^\/to-tickets #220/);
});

test('tickets drafted but not approved: WAIT on tickets:approved', () => {
  const issues = approvedFeature();
  issues[1] = issue(220, { parent: 214, approved: [L.specApproved], subIssues: [sub(221)] });
  const r = evaluate(221, ctx(issues, 'feat/UP-221-add-bookmark-button'));
  assert.equal(r.verdict, 'WAIT');
  assert.match(r.missing[0], /tickets:approved on #220/);
});

test('(d) approved ticket from the proposal: NEXT /implement on the unblocked ticket', () => {
  const r = evaluate(214, ctx(approvedFeature()));
  assert.equal(r.verdict, 'NEXT');
  assert.match(r.next, /^\/implement #221 .*feat\/UP-221-add-bookmark-button/);
});

test('(d) approved ticket on its branch: GO', () => {
  const r = evaluate(221, ctx(approvedFeature(), 'feat/UP-221-add-bookmark-button'));
  assert.equal(r.verdict, 'GO');
  assert.equal(r.stage, 'implementation');
});

test('approved ticket on the wrong branch: NEXT switch branch', () => {
  const r = evaluate(221, ctx(approvedFeature(), 'dev'));
  assert.equal(r.verdict, 'NEXT');
  assert.match(r.next, /Switch to branch feat\/UP-221-add-bookmark-button/);
});

test('blocked ticket: WAIT on its blocker', () => {
  const r = evaluate(222, ctx(approvedFeature(), 'feat/UP-222-bookmarks-page'));
  assert.equal(r.verdict, 'WAIT');
  assert.match(r.missing[0], /blocker #221/);
});

test('split ticket routes to its sub-issues', () => {
  const issues = approvedFeature();
  issues[2] = issue(221, { parent: 220, subIssues: [sub(230)] });
  issues.push(issue(230, { title: 'Button only', parent: 221 }));
  const r = evaluate(221, ctx(issues, 'feat/UP-221-x'));
  assert.equal(r.verdict, 'NEXT');
  assert.match(r.next, /^\/implement #230/);
  assert.equal(evaluate(230, ctx(issues, 'feat/UP-230-button-only')).verdict, 'GO');
});

test('(e) bug on its branch: GO, routed to diagnosing-bugs', () => {
  const r = evaluate(301, ctx([issue(301, { labels: [L.bug] })], 'fix/UP-301-login'));
  assert.equal(r.verdict, 'GO');
  assert.equal(r.route, 'bug');
  assert.match(r.next, /diagnosing-bugs/);
});

test('bug off its branch: NEXT switch to fix/ branch', () => {
  const r = evaluate(301, ctx([issue(301, { title: 'Login fails', labels: [L.bug] })], 'dev'));
  assert.equal(r.verdict, 'NEXT');
  assert.match(r.next, /fix\/UP-301-login-fails/);
});

test('chore on its branch: GO with a short plan', () => {
  const r = evaluate(302, ctx([issue(302, { labels: [L.chore] })], 'chore/UP-302-bump'));
  assert.equal(r.verdict, 'GO');
  assert.match(r.next, /plan/);
});

test('light route honours lightRouteRequires when configured', () => {
  const config = { ...CONFIG, lightRouteRequires: ['triage:accepted'] };
  const r = evaluate(301, ctx([issue(301, { labels: [L.bug] })], 'fix/UP-301-x', config));
  assert.equal(r.verdict, 'WAIT');
  assert.match(r.missing[0], /triage:accepted/);
});

test('issue with no route label: WAIT with forms', () => {
  const r = evaluate(180, ctx([issue(180, { labels: ['Improvement'] })]));
  assert.equal(r.verdict, 'WAIT');
  assert.equal(r.stage, 'unrouted');
  assert.ok(r.forms);
});

test('unknown issue: ERROR', () => {
  assert.equal(evaluate(999, ctx([])).verdict, 'ERROR');
});
