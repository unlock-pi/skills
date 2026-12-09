# UnlockPi Internal Skills

Agent skills for UnlockPi engineering, installable into any project. They work in Claude Code, Codex and other agents that read `SKILL.md`.

| Skill | Category | What it does |
|---|---|---|
| `better-readmes` | documentation | Writes a focused README that fits the repo's doc hierarchy. Explicit only: type `/better-readmes`. |
| `better-dashboards` | frontend | Guides dashboard UI built with coss ui and shadcn/ui. |

## Install into a project

**Any agent, via the `skills` CLI (recommended).** This is what `app.unlockpi.ai-webapp` uses. It records the installed version in `skills-lock.json` so the whole team gets the same copy.

```sh
npx skills add unlock-pi/skills                          # pick skills interactively
npx skills add unlock-pi/skills --skill better-readmes   # one skill
npx skills add unlock-pi/skills --list                   # see what's available
```

Teammates restore the pinned skills with `npx skills install`.

**Claude Code, as a plugin.** This installs all skills together, namespaced as `unlockpi-skills:<skill>`.

```text
/plugin marketplace add unlock-pi/skills
/plugin install unlockpi-skills@unlockpi
```

Start a fresh session after installing so the agent picks the skills up.

## Layout

```text
skills/
  <category>/
    <skill-name>/
      SKILL.md              Instructions plus frontmatter (name, description)
      references/           Optional: detail the skill loads only when needed
      scripts/              Optional: deterministic helpers the skill runs
      agents/openai.yaml    Optional: Codex UI metadata
.claude-plugin/
  plugin.json               Claude Code plugin: lists every skill path
  marketplace.json          Claude Code marketplace: lets /plugin install find it
plugin.json                 Codex plugin identity
.agents/plugins/            Codex marketplace entry
```

The `skills` CLI finds skills by scanning for `SKILL.md`, so it needs no manifest.

## Work on a skill locally

1. Clone this repo and edit the skill.
2. Install it from your local path into a test project:
   ```sh
   cd path/to/test-project
   npx skills add path/to/unlock-pi-skills --skill <skill-name>
   ```
   For Claude Code you can also run `claude plugin marketplace add path/to/unlock-pi-skills --scope local` there, then `claude plugin install unlockpi-skills@unlockpi --scope local`.
3. Open a **fresh** session in the test project and try the prompts the skill should, and shouldn't, fire on.
4. Repeat steps 1–3 after each change. Installed copies don't update themselves.

## Add a skill

- Put it in `skills/<category>/<skill-name>/`. The folder name must match `name` in the frontmatter.
- Every skill needs `SKILL.md` with `name` and `description` frontmatter. Without both it won't load.
- Keep `SKILL.md` focused on the outcome, steps and completion criteria. Move long reference material into `references/`.
- Add `references/`, `scripts/` or `assets/` only when the skill has a concrete need for them.
- Use model-invoked skills only for discipline the agent should discover automatically. Use explicit-only skills when you want to choose when the workflow's higher-level judgement begins; `better-readmes` is explicit-only.
- Add the skill's path to `skills` in `.claude-plugin/plugin.json`, and add it to the table above.
- Before opening a PR, check that both tools see it:
  ```sh
  npx skills add . --list
  claude plugin validate .
  ```

This structure takes the useful organizational idea from Matt Pocock's skills—small, composable, category-grouped workflows—while staying installable by both the `skills` CLI and Claude Code.


## Things we're chasing to solve:

1. How do you stop mindless code from entering your code, and more importantly, make the dev understand what he's doing
2. How are features built in high-tech companies (is it design first, or grill, who decides, how do we give the dev the ability to add new files, while keeping the whole team in sync with what he's doing)
3. Should designers make the designs manually, or just ai to make the first copy and from there, should they just tweak the micro details, is this how it works?
4. should pr's be merged by AI using skills (matt-pocock/pr-skills) or should a real person do it (and should it be a devops guy or some who knows the tech, becz, a lot of times, the DevOps guy might not know the thing itself)
5. wtf, how do i stop people from making codechanges in the whole codebase itself, like their coding agent will randomly make changes in some packages and so on, that it directly affects the code that is not in their scope
6. how do we test system prompts, whether they got better or have we overwritten them (just for the sake of writting)

  
