# Scope

This repo is the set of skills UnlockPi engineers use every day. It is curated: each change is judged against the bar below.

## The bar

A change to a skill earns its place when it clears **both** parts:

1. **Observed failure.** It describes something that went wrong in a real session: what you ran, what the skill did, what you expected. A hypothetical improvement ("it would be better if...") waits until a session shows it.
2. **Fits the pipeline.** It matches the UnlockPi pipeline as `police` maps it, and nothing in [`.out-of-scope/`](./.out-of-scope/). A preference for one person's workflow belongs in that person's own `CLAUDE.md`.

Size is irrelevant: a one-word fix and a rewrite face the same bar.

## By bucket

- **`engineering/`, `productivity/`**: the bar above.
- **`in-progress/`**: drafts. Change them freely; promote one by moving it to a promoted bucket with a docs page, a README entry and a `plugin.json` entry.
- **New skills**: if the behaviour composes from existing skills (ours or Matt Pocock's), it does not get a new one. Otherwise it starts in `in-progress/`.

## Already decided

Each file in [`.out-of-scope/`](./.out-of-scope/) records one rejected concept and why. Read them before filing:

- [`ai-written-proposals.md`](./.out-of-scope/ai-written-proposals.md)
