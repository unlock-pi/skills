# The police script decides the verdict; the model relays it

`police` gates code changes behind the UnlockPi pipeline. Whether work may proceed depends on GitHub state: which labels sit on which issue in the proposal, spec and ticket tree, who applied them, and which blockers are still open. A model judging that state from `gh` output would judge it differently from run to run, and a gate that varies is no gate.

So the judgement lives in `skills/engineering/police/scripts/check-stage.mjs`: given an issue number or a branch, it prints a **verdict** (GO, NEXT, WAIT, NO-ISSUE, ERROR) with the missing approvals and the next step, and exits 0 for GO, 1 for any stop, 2 for an error. `SKILL.md` tells the model to run it and relay the verdict as printed.

Three consequences:

- **One check, many callers.** The later layers (a Claude Code `PreToolUse` hook, a CI step in the webapp's `pr-standards.yml`, an `unpi` CLI) call the same script unchanged and read only the exit code.
- **Testable without a model.** The decision logic is a pure function over issue data, covered by `check-stage.test.mjs`.
- **Config, not code, for the team's choices.** Label names, approvers, the base branch and the light-route gate live in `scripts/pipeline.json`.

`police` is a router over the pipeline skills, not a runner: `/grill-with-docs`, `/to-spec`, `/to-tickets` and `/implement` are user-invoked, so `police` hands the developer the command (see [invocation](../invocation.md)). Model-invoked `diagnosing-bugs` is the one it calls itself.
