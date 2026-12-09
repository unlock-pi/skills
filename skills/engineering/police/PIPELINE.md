# The UnlockPi pipeline

Every code change follows one of three routes. State lives in GitHub: the sub-issue tree (proposal → spec → tickets → PRs) plus labels. `scripts/check-stage.mjs` reads that state and returns the verdict; exact label names, approvers and the base branch live in `scripts/pipeline.json`.

## Routes

| Route | Starts with | Strictness | Path to code |
|---|---|---|---|
| Feature | Proposal issue (`proposal.yml`), written by the developer | Strict: every stage approved | proposal → grilling → spec → tickets → one ticket per session → review |
| Bug | Bug issue (`bug.yml`) | Light | diagnose → fix → review |
| Small change | Chore issue (`chore.yml`) | Light | short plan → change → review |

The lead's route label on an issue is final.

## Feature stages

| Stage | Command (fresh session) | Produces | Gate | Gate sits on |
|---|---|---|---|---|
| Proposal | none: the developer writes it by hand | proposal issue | `proposal:approved` | proposal |
| Grilling | `/grill-with-docs #<proposal>` | summary comment on the proposal, glossary/ADR updates | `grilling:done` | proposal |
| Spec | `/to-spec #<proposal>` | one spec issue, a sub-issue of the proposal | `spec:approved` | spec |
| Tickets | `/to-tickets #<spec>` | ticket sub-issues of the spec, with blockers and acceptance criteria | `tickets:approved` | spec |
| Implementation | `/implement #<ticket>` | one PR per ticket, `Closes #<ticket>` | the script returns GO | ticket |
| Review | `/code-review` in a separate session, then a human PR approval | merged PR | 1 approval (branch ruleset) | PR |

A ticket that turns out too big is split into sub-issues of itself; the checkpoint then routes to those.

## Light routes

A bug or chore issue with its route label is ready to work on as soon as it exists. The lead reviews at the PR. To add a gate before code later, list its label in `lightRouteRequires` in `scripts/pipeline.json`.

- **Bug**: the `diagnosing-bugs` skill first (a red feedback loop before any theory), then the fix.
- **Small change**: a two-to-three line plan (what, why, which files), then the change.

## Choosing a route

Judge by **blast radius**: how far the change reaches.

Choose **feature** when the work does any of these, or when it's unclear:
- adds user-facing behaviour
- touches a shared package or more than one area of the app
- changes a database schema, an API contract or a dependency
- needs more than one PR

Choose **bug** when existing behaviour is broken and the fix stays local. Choose **small change** for contained work: a copy tweak, a config value, a version bump, a refactor inside one module.

## When work outgrows its route

Light-route work has outgrown it when it reaches about five files, a second package, a schema, an API contract or a dependency. A ticket has outgrown its fence when it needs files or behaviour its acceptance criteria and Scope never named.

Pause and show the developer what grew. Then:
- light route → suggest a feature proposal, written by the developer, for the larger change
- ticket → suggest splitting it into sub-issues of the ticket, for the lead to approve

## Approvals

An approval counts when the label is on the right issue and was applied by an approver: someone in `approvers` in `scripts/pipeline.json`, or, while that list is empty, anyone other than the issue's author. The script checks who applied each label.

## Branches

One branch per issue, from `dev`, named `<prefix>/UP-<issue>-<slug>`: `feat/` for tickets, `fix/` for bugs, `chore/` for small changes. Code edits happen on the branch that carries the issue's number. This matches the webapp's `pr-standards.yml` rule.

## Why fresh sessions

Each stage gets a fresh session so the agent works in its smart zone: full attention on one stage, with no leftover context from the last. Tickets are sized to fit one session for the same reason.

## Why proposals are hand-written

The proposal is where a developer shows they understand the problem: the approver judges the developer's thinking, not a model's. The agent can explain the template and answer factual questions about the codebase; the words are the developer's.

## One-time setup per repo

- Matt Pocock's pipeline skills installed: `grill-with-docs`, `grilling`, `domain-modeling`, `to-spec`, `to-tickets`, `implement`, `tdd`, `code-review`, `diagnosing-bugs`.
- `/setup-matt-pocock-skills` run once, so `to-spec` and `to-tickets` know the tracker is GitHub.
- Issue forms in `.github/ISSUE_TEMPLATE/`: `proposal.yml`, `bug.yml`, `chore.yml`.
- Labels created: the route and approval labels in `scripts/pipeline.json`.
- `gh` installed and signed in (`gh auth login`); Node.js 18 or later.

## Limits

The checkpoint guides the agent it runs in. A later Claude Code `PreToolUse` hook and a CI step in `pr-standards.yml` will call the same script; its exit code (0 GO, 1 stop, 2 error) is what they read.
