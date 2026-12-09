# UnlockPi Skills

The agent skills UnlockPi engineers use every day, so every code change follows one pipeline, whatever harness you work in.

Most of the process is Matt Pocock's [skills](https://github.com/mattpocock/skills) (grilling, spec, tickets, implement, code review). This repo adds what is ours: `police`, the checkpoint that keeps work on that pipeline, and the skills we write along the way.

## Installation

### Access

`unlock-pi/skills` is for UnlockPi's internal use. While the repo is private, every install route reads it through your GitHub sign-in: run `gh auth login`, then `gh auth setup-git` so `git` uses the same sign-in. `police` needs `gh` signed in either way.

### Install

Pick one route per agent: installing both gives you every skill twice.

**Claude Code (updates with `/plugin update`)**

```text
/plugin marketplace add unlock-pi/skills
/plugin install unlockpi-skills@unlockpi
```

**Any agent, or editable files pinned per project (`skills` CLI)**

```bash
npx skills@latest add unlock-pi/skills                      # choose skills and agents
npx skills@latest add unlock-pi/skills --skill police       # one skill
```

The CLI records what it installed in `skills-lock.json`; commit it, and teammates restore the same versions with `npx skills install`. Update with `npx skills@latest update`.

**A skill from `in-progress/`**: the plugin leaves drafts out; install one by name with the `skills` CLI (`--skill <name>`).

### Then

Start a fresh session so the agent loads the skills.

## Skills

### Model-invoked

The agent reaches for these on its own; you can also type them.

- **[police](./skills/engineering/police/SKILL.md)**: The checkpoint before any code change. Reads the issue's place in the UnlockPi pipeline from GitHub, then waves the work through or hands over the next step. [Docs](./docs/engineering/police.md)

### User-invoked

Reachable only when you type them.

- **[better-readmes](./skills/engineering/better-readmes/SKILL.md)**: Write a focused README that fits its place in the repo's document hierarchy. [Docs](./docs/engineering/better-readmes.md)

Drafts live in [`skills/in-progress/`](./skills/in-progress/README.md), outside the plugin.

## The pipeline

Feature: a proposal you write yourself, then grilling, spec, tickets, one ticket per fresh session, and review, with an approval at each gate. Bug and small change: an issue, then the work. `police` holds the map in [`PIPELINE.md`](./skills/engineering/police/PIPELINE.md); the words it uses are in [`GLOSSARY.md`](./GLOSSARY.md).

## Working on these skills

See [`CONTRIBUTING.md`](./CONTRIBUTING.md). The rules for the repo's shape are in [`AGENTS.md`](./AGENTS.md), and the bar for a change is in [`SCOPE.md`](./SCOPE.md).

## Things we're chasing to solve:

1. How do you stop mindless code from entering your code, and more importantly, make the dev understand what he's doing
2. How are features built in high-tech companies (is it design first, or grill, who decides, how do we give the dev the ability to add new files, while keeping the whole team in sync with what he's doing)
3. Should designers make the designs manually, or just ai to make the first copy and from there, should they just tweak the micro details, is this how it works?
4. should pr's be merged by AI using skills (matt-pocock/pr-skills) or should a real person do it (and should it be a devops guy or some who knows the tech, becz, a lot of times, the DevOps guy might not know the thing itself)
5. wtf, how do i stop people from making codechanges in the whole codebase itself, like their coding agent will randomly make changes in some packages and so on, that it directly affects the code that is not in their scope
6. how do we test system prompts, whether they got better or have we overwritten them (just for the sake of writting)

  
