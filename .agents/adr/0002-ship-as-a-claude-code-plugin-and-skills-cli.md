# Ship as a Claude Code plugin and through the `skills` CLI; no native Codex plugin

Skills live in bucket folders, and only the promoted buckets (`engineering/`, `productivity/`) ship. A plugin must expose the promoted set and nothing else.

- **Claude Code**: `.claude-plugin/plugin.json` accepts `skills` as an array of skill-directory paths, so we list the promoted skills one by one. `.claude-plugin/marketplace.json` makes the repo its own marketplace.
- **Codex**: a Codex plugin takes `skills` as a single path and discovers `SKILL.md` files under it recursively. Pointing it at `./skills/` would also ship `in-progress/` and `deprecated/`. mattpocock/skills hit the same wall and deferred its Codex plugin for this reason.
- **`skills` CLI** (`npx skills add unlock-pi/skills`) serves every agent, Codex included, and pins versions per project in `skills-lock.json`, which `app.unlockpi.ai-webapp` already uses.

## Decision

- Ship the Claude Code plugin, curated to the promoted set.
- Keep the `skills` CLI as the install route for every other agent.
- Remove the earlier root `plugin.json` and `.agents/plugins/marketplace.json` (Codex packaging). Revisit if Codex accepts a list of skill paths.

## Invariants this creates

- Every promoted skill has an entry in `.claude-plugin/plugin.json`'s `skills` array.
- The `version` in `.claude-plugin/plugin.json` and in the marketplace entry tracks `package.json`: `npm run version` syncs them, and `npm run check` fails if they drift. Claude Code uses the plugin `version` to decide when installed users see an update.
