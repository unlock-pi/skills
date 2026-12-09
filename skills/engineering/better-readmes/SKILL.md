---
name: better-readmes
description: "Create a focused, context-aware README."
disable-model-invocation: true
---

# Better READMEs

Build the **document hierarchy**: each Markdown file owns one useful slice of context, and points to the file that owns the next slice. A README earns each section by removing a real reader question or failure point without repeating a neighbour's job.

## 1. Map the document hierarchy

Before planning content, inspect the target directory; its ancestor READMEs; sibling Markdown files; and documentation that the target or its parent links to. Read the files that define setup, contribution, architecture, operations, or the target feature's contract. Identify what each already owns and which reader the target README serves.

Finish this step only when the README's boundary is clear: which information belongs here, which belongs elsewhere, and which existing document it should link to.

## 2. Resolve the reader and scope

Ask up to three concise questions when the repository does not establish the answers:

- Who is the primary reader and what should they be able to do after reading this file?
- Should this be a focused README that links to dedicated documents, or the reader's single comprehensive entry point?
- Is there a required outline, decision, or operational detail that must live here?

If the answers are unavailable, prefer the focused form. A root README may own the project's first-run path; an application, package, feature, or subfolder README should describe its local purpose, interface, commands, decisions, and links without restating inherited setup.

Finish this step only when the reader, the desired depth, and the README's place in the document hierarchy are known.

## 3. Write the smallest useful document

Start with local purpose and reader outcome. Add only the material this file owns: for example, a root project's first-run path; a package's API and usage; or a feature directory's boundaries, decisions, and local commands. Link to the existing owner for contribution rules, system architecture, deployment, or shared setup.

Use the repository's names, commands, and evidence. Write direct, natural prose with concrete nouns and actions. Preserve useful existing voice when updating. Remove generic headings, hype, and template language that do not help this reader act.

## 4. Verify the hand-off

Recheck every claim, command, link, file path, and environment variable against the repository. Confirm that inherited material is linked instead of copied, local material is not stranded in another document, and all Markdown links resolve. Run safe, relevant validation when available. Call out facts that cannot be verified locally instead of inventing them.

The README is complete when it serves its reader, fits the document hierarchy, has supported claims, contains no credentials, and reads as though it was written by someone who understands this repository.
