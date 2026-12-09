## What it does

`police` is the **checkpoint** every UnlockPi code change passes through. Before the agent edits code, it finds the issue the work belongs to, reads where that issue stands in the pipeline, and either waves the work through or hands you the one step that moves it on: an issue form to fill in, an approval to wait for, or the next command to run in a fresh session.

The defining constraint: **the script decides, not the model.** `scripts/check-stage.mjs` reads the issue tree and labels from GitHub and returns a **verdict** (GO, NEXT, WAIT, NO-ISSUE or ERROR). The agent relays it as printed, so two developers in the same spot always get the same answer.

## When to reach for it

Type `/police`, or the agent reaches for it on its own whenever you ask it to build, add, fix, change or refactor code, to write a proposal, or what's next on an issue. You rarely need to call it: it is meant to catch you.

## Prerequisites

- `gh` installed and signed in (`gh auth login`), and Node.js 18 or later.
- In the project: the issue forms (`proposal.yml`, `bug.yml`, `chore.yml`) on the default branch, and the labels from `skills/engineering/police/scripts/pipeline.json` created.
- Matt Pocock's pipeline skills installed (`grill-with-docs`, `grilling`, `domain-modeling`, `to-spec`, `to-tickets`, `implement`, `tdd`, `code-review`, `diagnosing-bugs`), and `/setup-matt-pocock-skills` run once in the project.

## Three routes, one checkpoint

| Route | Starts with | Before code |
|---|---|---|
| Feature | A proposal you write yourself | Every gate approved: proposal, grilling, spec, tickets. Then one ticket per fresh session with `/implement` |
| Bug | A bug issue | Nothing more: `diagnosing-bugs` first, then the fix |
| Small change | A chore issue | A two-to-three line plan, then the change |

The route follows **blast radius**: new user-facing behaviour, a shared package, a schema, an API contract or a dependency means feature. Light work that grows past that gets paused and pointed back to a proposal.

## The verdicts

- **GO**: you're on the issue's branch and everything it needs is approved. The agent works inside the **fence**: the issue's acceptance criteria, Scope and Out of Scope.
- **NEXT**: run the command it names, in a fresh session (`/grill-with-docs #214`, `/to-spec #214`, `/to-tickets #220`, `/implement #221`), or switch to the issue's branch.
- **WAIT**: an approval or a blocking ticket is missing; it names which, and who gives it.
- **NO-ISSUE**: no issue yet; it gives you the form for your route.

## Common questions

**Can the agent write my proposal for me?**
No. `police` hands the pen back with the form link. It will explain what a section asks for and look up facts in the codebase you need for Scope and Risks, but the sentences are yours: the approver is judging your understanding. See `.out-of-scope/ai-written-proposals.md`.

**Does this stop me if I never trigger it?**
Not yet. A skill guides the agent it runs in. A Claude Code hook and a CI step on PRs, both calling the same script, are the next layers.

**Does a one-line fix need the whole feature process?**
No. Bugs and small changes take the light route: an issue and a branch, then the work. The feature route is for work with a wide blast radius.

**What if the AI's result needs small fixes after `/implement`?**
Ask for them on the ticket's branch. While the ticket is open, the checkpoint answers GO and the agent edits inside the fence, in the same session or a fresh one, without running `/implement` again. One GO covers the session, so a run of small tweaks gets checked once. A tweak that reaches past the ticket's Scope pauses for a new ticket. Once the PR is merged and the ticket closed, a tweak takes the light route: open a chore or bug issue.

**Who can approve?**
The people listed in `approvers` in `pipeline.json`. While that list is empty, anyone except the issue's author: approving your own issue does not count.

## It's working if

- Asking for a change with no issue gets a 🚨 stop and a form link, before any file is touched.
- An unapproved proposal gets WAIT, naming the missing label and who gives it.
- Each pipeline step starts in a fresh session with the exact command `police` handed over.
- Small fixes after `/implement` on an open ticket's branch go through with a single GO, without re-running `/implement`.
- PRs arrive on `feat/UP-<n>-...`, `fix/UP-<n>-...` or `chore/UP-<n>-...` branches, one issue each, with `Closes #<n>`.
