## What it does

`better-readmes` writes or rewrites a README so it fits its place in the repo's **document hierarchy**: each Markdown file owns one slice of context and links to the file that owns the next. It maps the neighbouring docs first, settles who the README is for, writes the smallest document that serves that reader, then checks every command, path and link against the repo.

The defining constraint: a README earns each section by answering a real reader question that no neighbouring document already owns. A package README links to the root setup instead of copying it.

## When to reach for it

You invoke this by typing `/better-readmes`, and the agent won't reach for it on its own. Reach for it when a README is missing, bloated, or repeating what other docs already say. For the agent-facing files (`AGENTS.md`, `CLAUDE.md`, a `SKILL.md`), use Matt Pocock's `writing-for-agents` instead.

## What one run does

1. Maps the document hierarchy: the target folder, parent READMEs, sibling docs, and what each already owns.
2. Settles the reader and depth, asking up to three questions when the repo can't answer them, and defaulting to a focused README.
3. Writes the smallest useful document, in the repo's own names and commands.
4. Verifies the hand-off: every claim, command, link and path checked, nothing inherited copied in.

## Common questions

**Will it make my README longer?**
Usually shorter. It moves material to the document that owns it and links there.

## It's working if

- The README opens with what this folder is and who it serves, not a generic template heading.
- Setup and contribution rules appear once in the repo, and other READMEs link to them.
- Every command and link in the README works when you try it.
