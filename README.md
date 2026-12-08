# UnlockPi Internal Skills

This repository packages internal agent workflows as one portable plugin. The first skill is `better-readmes`.

## Layout

```text
plugin.json                         Plugin identity
.agents/plugins/marketplace.json   Local development marketplace entry
skills/
  documentation/
    better-readmes/
      SKILL.md                      Agent instructions and invocation metadata
      agents/openai.yaml            Optional UI metadata
```

## Conventions

- Put each skill in `skills/<category>/<skill-name>/`.
- Keep `SKILL.md` focused on the outcome, process, and completion criteria.
- Add `references/`, `scripts/`, or `assets/` only when a skill has a concrete need for them.
- Use model-invoked skills only for discipline the agent should discover automatically. Use explicit-only skills when you want to choose when the workflow's higher-level judgement begins; `better-readmes` is explicit-only.

This structure takes the useful organizational idea from Matt Pocock's skills—small, composable, category-grouped workflows—while using the current portable Codex plugin layout.


## Things we're chasing to solve:

1. How do you stop mindless code from entering your code, and more importantly, make the dev understand what he's doing
2. How are features built in high-tech companies (is it design first, or grill, who decides, how do we give the dev the ability to add new files, while keeping the whole team in sync with what he's doing)
3. Should designers make the designs manually, or just ai to make the first copy and from there, should they just tweak the micro details, is this how it works?
4. should pr's be merged by AI using skills (matt-pocock/pr-skills) or should a real person do it (and should it be a devops guy or some who knows the tech, becz, a lot of times, the DevOps guy might not know the thing itself)
5. wtf, how do i stop people from making codechanges in the whole codebase itself, like their coding agent will randomly make changes in some packages and so on, that it directly affects the code that is not in their scope
6. how do we test system prompts, whether they got better or have we overwritten them (just for the sake of writting)

  
