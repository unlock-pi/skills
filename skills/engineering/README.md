# Engineering

Skills UnlockPi engineers use daily for code work.

## User-invoked

Reachable only when you type them (Claude Code: `disable-model-invocation: true`; Codex: `policy.allow_implicit_invocation: false` in `agents/openai.yaml`).

- **[better-readmes](./better-readmes/SKILL.md)**: Write a focused README that fits its place in the repo's document hierarchy, every command and link checked.

## Model-invoked

Model- or user-reachable (trigger phrasing so the model can reach for them).

- **[police](./police/SKILL.md)**: The checkpoint before any code change. Reads the issue's place in the UnlockPi pipeline from GitHub, then waves the work through or hands over the next step.
