# UnlockPi Skills

Agent skills for UnlockPi engineering, organized into buckets under `skills/`. The pipeline terms below are the ones `police` speaks; the pipeline itself is mapped in `skills/engineering/police/PIPELINE.md`.

## Language

**Pipeline**:
The one path every UnlockPi code change travels, by one of three **Routes**. Its state lives in GitHub: the sub-issue tree plus labels.
_Avoid_: process, workflow (for the whole path)

**Route**:
Which path a piece of work takes: **feature** (strict), **bug** or **small change** (light). Chosen by **Blast radius**; a lead's route label is final.
_Avoid_: track, lane, type

**Proposal**:
The issue that starts a feature, written by the developer in their own words through `proposal.yml`. The root of the feature's issue tree.
_Avoid_: RFC, feature request, idea

**Spec**:
The one issue per feature that `/to-spec` publishes as a sub-issue of the **Proposal**.

**Ticket**:
A sub-issue of the **Spec**, sized for one fresh session, with checkable acceptance criteria and its blockers. One PR per ticket.
_Avoid_: task, story, slice (except when quoting `to-tickets`)

**Gate**:
An approval label that must sit on a specific issue, applied by an approver, before the work moves on: `proposal:approved`, `grilling:done`, `spec:approved`, `tickets:approved`.
_Avoid_: check, sign-off label

**Checkpoint**:
A run of `police`: find where the work stands, then wave it through or send it to its next step.

**Verdict**:
What the checkpoint script returns: **GO** (code edits allowed), **NEXT** (run a pipeline command), **WAIT** (an approval or blocker is missing), **NO-ISSUE** (open an issue first), **ERROR**.
_Avoid_: status, result

**Fence**:
The boundary of a piece of work: its acceptance criteria, Scope and Out of Scope. Edits stay inside it.

**Blast radius**:
How far a change reaches: files, packages, schema, API contracts, dependencies. Decides the **Route**, and when light work has outgrown it.

**Promoted**:
A skill in `engineering/` or `productivity/`: shipped in the plugin, listed in the README, given a docs page.

## Relationships

- A **Proposal** has one **Spec**; a **Spec** has many **Tickets**; a **Ticket** may split into sub-ticket **Tickets**
- Each **Gate** sits on one issue: the first two on the **Proposal**, the last two on the **Spec**
- A **Checkpoint** returns one **Verdict** for one issue

## Flagged ambiguities

- "ticket" in Linear and in Matt Pocock's `to-tickets` means any issue. Here a **Ticket** is only a sub-issue of a **Spec**; a bug or chore is an "issue".
- `UP-<n>` in branch names: the pipeline assumes `<n>` is the GitHub issue number. Webapp issues are synced from Linear, whose `UP-` keys may differ. Unresolved.
