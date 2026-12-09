# Model-invoked vs user-invoked

Every `SKILL.md` in this repo is a skill. The one axis that splits them is **invocation**, who can reach it:

- **User-invoked**: reachable **only by the human typing its name**. Set `disable-model-invocation: true` in the frontmatter (Claude Code) and `policy.allow_implicit_invocation: false` in `agents/openai.yaml` (Codex). The `description` is **human-facing**: a one-line summary read by a person browsing slash commands. Strip trigger lists ("Use when the user says...").
- **Model-invoked**: reachable by **model or user**. The default: omit `disable-model-invocation` and the `policy` block from `agents/openai.yaml`. The `description` is **model-facing**: front-load the leading word and keep one trigger per branch, so auto-invocation fires. The test for whether a skill should stay model-invoked: _could the model usefully reach for this on its own?_ `police` must be model-invoked: a checkpoint that waits to be called is not a checkpoint.

Each harness excludes a user-invoked skill from the model's reach in its own way, so nothing but the human can fire it: no other skill can. A user-invoked skill may invoke model-invoked skills, but it can never reach another user-invoked skill.

Every skill also carries an `agents/openai.yaml` beside its `SKILL.md`. It holds Codex UI metadata: `interface.display_name` and `interface.short_description` for the skill picker, and, for user-invoked skills, the `policy.allow_implicit_invocation: false` that pairs with `disable-model-invocation`. Keep the two in sync: a skill is user-invoked in both harnesses or neither.

Bucket `README.md`s and the top-level `README.md` group entries into **User-invoked** and **Model-invoked**.

## Dependencies between them

Dependencies are expressed as an explicit instruction to **call the Skill tool** with the named skill (`Call the Skill tool with "diagnosing-bugs"`), not deep `../other-skill/FILE.md` cross-references, and not a bare `/skill`-style mention left for the model to interpret.

This holds only when the named skill is **model-invoked**. A user-invoked skill (`/implement`, `/to-spec`, `/to-tickets`, `/grill-with-docs`) can never be reached this way: no other skill can call it. Name it as a command for the human to run, the way `police` hands over `next:`.

The Skill tool takes one skill per call. A step that needs two skills is two calls: say so (`Call the Skill tool twice, for "grilling" and "domain-modeling"`).
