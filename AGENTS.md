Skills are organized into bucket folders under `skills/`:

- `engineering/`: daily code work
- `productivity/`: daily non-code workflow tools
- `misc/`: kept around but rarely used, not promoted
- `in-progress/`: drafts: installable by name, not shipped in the plugin
- `deprecated/`: no longer used

Create a bucket folder (with its `README.md`) when its first skill lands.

Every skill in `engineering/` or `productivity/` (the **promoted** buckets) must have a reference in the top-level `README.md` and an entry in `.claude-plugin/plugin.json`'s `skills` array (the Claude Code plugin ships exactly the promoted set). Skills in `misc/`, `in-progress/`, and `deprecated/` must not appear in either.

Install commands are copied verbatim from [.agents/install-block.md](./.agents/install-block.md). `.claude-plugin/marketplace.json` is the repo's own marketplace, and the Claude Code plugin installs from it; every other agent installs with the `skills` CLI. Run `claude plugin validate .` after touching either manifest. [ADR 0002](./.agents/adr/0002-ship-as-a-claude-code-plugin-and-skills-cli.md) records why.

Each skill entry in the top-level `README.md` must link the skill name to its `SKILL.md`.

Each bucket folder has a `README.md` that lists every skill in the bucket with a one-line description, with the skill name linked to its `SKILL.md`. The promoted buckets' `README.md`s and the top-level `README.md` group entries into **User-invoked** and **Model-invoked**; non-promoted bucket `README.md`s use a flat list.

Skills in the promoted buckets also have a human-facing docs page at `docs/<bucket>/<skill-name>.md` (the docs tree mirrors the promoted bucket folders under `skills/`). When you add, rename, or change the behaviour of a promoted skill, create or re-sync its docs page following [.agents/writing-docs.md](./.agents/writing-docs.md). A finished page carries four sections: **What it does**, **When to reach for it**, **Common questions**, and **It's working if**. Skills in the non-promoted buckets get **no** docs page.

Every `SKILL.md` is either user-invoked (`disable-model-invocation: true` plus `policy.allow_implicit_invocation: false` in `agents/openai.yaml`, reachable only by the human) or model-invoked (model- or user-reachable). See [.agents/invocation.md](./.agents/invocation.md).

Write and edit every skill and doc with the `writing-for-agents` skill from [mattpocock/skills](https://github.com/mattpocock/skills): steps that end on a completion criterion, reference pushed behind pointers, leading words, positive phrasing.

[`police`](./skills/engineering/police/SKILL.md) holds the map of the UnlockPi delivery pipeline: `PIPELINE.md` for the process, `scripts/pipeline.json` for label names, approvers and branches. Whenever a pipeline stage, label, approver or routed command changes, update both, re-sync `docs/engineering/police.md`, and run `npm test`. A pipeline map that disagrees with the team's real process is a checkpoint that lies.

Every user-visible change to a skill ships with a changeset (`npx changeset`), one per change, written as a sentence a teammate can read in the changelog. `npm run version` (run by the release workflow) bumps `package.json` and syncs the version into both plugin manifests.

Before opening a PR, run `npm run check`: frontmatter, plugin version sync, and every skill's tests.

To (re)link every skill outside `deprecated/` and `misc/` into the local harness skill directories (`~/.claude/skills`, `~/.agents/skills`), run `npm run link-skills`. Each entry links into this repo, so a `git pull` keeps installed skills current; re-run it after adding, removing, or renaming a skill.

No em-dashes anywhere in this repo's prose (`SKILL.md` files, docs, `README.md`, ADRs, changesets, code comments). Where a sentence reaches for one, rewrite it with a comma, colon, period, parentheses, or a conjunction, whichever the sentence actually wants; never do a blind character substitution.

Every skill that dispatches a subagent says to start it with a fresh context window. Some harnesses (Codex, for one) fork the parent conversation by default, and a fork inherits the parent's context, which is what the subagent was meant to escape.

Words with a fixed meaning in this repo live in [`GLOSSARY.md`](./GLOSSARY.md). Changes are judged against [`SCOPE.md`](./SCOPE.md).
