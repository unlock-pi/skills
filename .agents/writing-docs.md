# Writing docs pages

Every skill in a promoted bucket has a human-facing **docs page** at `docs/<bucket>/<skill-name>.md`. The docs tree mirrors the promoted bucket folders under `skills/`.

A user-invoked skill never fires on its own, so the developer is the index that has to remember it exists and when to reach for it. That memory is **cognitive load**. A docs page pays it down: a teammate reads it once and knows when to reach for the skill. A model-invoked skill like `police` fires on its own, so its page instead explains what it is doing to you and why.

Act whenever a promoted skill is added, renamed, or has its behaviour changed: create or re-sync its docs page. A rename moves the file too.

Link other skills' pages relatively (`[police](./police.md)`), and files in the repo by their repo path.

There is no H1. The page takes its title from the file name.

## Page structure

Fill the template below, keeping its order. `## Prerequisites` and the free-form middle carry only what the skill needs; every other heading appears on every page.

<page-template>

## What it does

One or two plain-language paragraphs. Lead with the skill's one-sentence job, then state the **defining constraint**: the single fact that makes this skill behave differently from the obvious default (for `police`: the script decides the verdict, not the model).

## When to reach for it

Two beats:

- **Invocation mode.** User-invoked: "You invoke this by typing `/<name>`, and the agent won't reach for it on its own." Model-invoked: "Type `/<name>`, or the agent reaches for it when ..."
- **Trigger boundary.** "Reach for this when ...". Where the skill is confusable with a sibling, add the other half: "for X instead, use [sibling](./sibling.md)."

## Prerequisites

Optional. What must be in place for the skill to work: a tool signed in, labels created, forms published, another skill installed.

## <free-form middle>

One to three short sections, in the skill's own vocabulary, that make it click: the loop it runs, the artifact it produces, the fork it makes. Surface the skill's **leading word** (`checkpoint`, `verdict`, `fence`).

## Common questions

The questions teammates really ask, each in bold with the answer beneath it. An observed question beats an invented one: look in this repo's issues (`gh issue list --repo unlock-pi/skills --search "<skill-name>" --state all`) and in the pilot notes before you write any. Keep the count honest to the evidence, sharpest first.

## It's working if

A few bullets naming what the reader sees when the skill is doing its job, checkable without opening `SKILL.md`.

</page-template>

A page carries no install commands: it points at the install section of the top-level `README.md`.
