# Contributing

Every change is judged against the bar in [`SCOPE.md`](./SCOPE.md). Read it first. The rules for the repo's shape live in [`AGENTS.md`](./AGENTS.md), which your agent reads too.

## Where each request goes

| You have | Go to |
| --- | --- |
| A skill did the wrong thing in a session | [Bug issue](https://github.com/unlock-pi/skills/issues/new?template=bug.yml) |
| A change to an existing skill, or the pipeline | [Idea issue](https://github.com/unlock-pi/skills/issues/new?template=idea.yml) |
| A new skill | Start it in `skills/in-progress/` on a branch, then open a PR |

## Issues written with AI

Agents are welcome to help, but you post the issue, so you own it:

- **One problem per issue.**
- **Short.** If it does not fit on one screen, cut it.
- **Repro first.** The steps that show the problem come before any analysis.
- **No pasted specs.** Describe the problem; the fix is designed in review.

## Working on a skill

1. Clone the repo and run `npm install`.
2. Run `npm run link-skills` once: your harness now loads every skill straight from this clone.
3. Edit the skill with the `writing-for-agents` skill loaded.
4. Test in a **fresh** session in a real project: the prompts it should fire on, and the ones it shouldn't.
5. Run `npm run check`, add a changeset with `npx changeset`, and open a PR to `main`.

## Adding a skill

- Folder: `skills/<bucket>/<skill-name>/`, with the folder name matching `name` in the frontmatter.
- `SKILL.md` with `name` and `description` frontmatter, and `agents/openai.yaml` beside it, both set for the same [invocation](./.agents/invocation.md).
- Reference material as capitalised sibling files (`PIPELINE.md`), scripts under `scripts/` with tests beside them.
- Promoted buckets only: a `plugin.json` entry, a top-level `README.md` entry, a bucket `README.md` entry, and a docs page per [`.agents/writing-docs.md`](./.agents/writing-docs.md).
