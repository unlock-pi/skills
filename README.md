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
