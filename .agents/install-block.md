# The canonical install block

One install story, one wording. `README.md`, every bucket `README.md`, and every page under `docs/` must say **this** and nothing else. Change it here first, then propagate.

## Access

`unlock-pi/skills` is for UnlockPi's internal use. While the repo is private, every install route reads it through your GitHub sign-in: run `gh auth login`, then `gh auth setup-git` so `git` uses the same sign-in. `police` needs `gh` signed in either way.

## Install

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

## Then

Start a fresh session so the agent loads the skills.
