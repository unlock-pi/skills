#!/usr/bin/env node
// Dev-only: links every skill in this repo into the local harness skill
// directories, so edits here load in the next fresh session with no reinstall:
//   ~/.claude/skills   Claude Code
//   ~/.agents/skills   Codex and other Agent Skills-compatible harnesses
// `deprecated/` and `misc/` are skipped; `in-progress/` is linked, since this
// local install is where drafts get tried.
//
// Uses directory junctions on Windows (no admin or Developer Mode needed) and
// symlinks elsewhere. An existing link is replaced; an existing real folder is
// left alone with a warning, unless you pass --force.
//
// Usage: node scripts/link-skills.mjs [--dest <dir>]... [--force] [--dry-run]

import { existsSync, lstatSync, mkdirSync, readdirSync, realpathSync, rmSync, symlinkSync, unlinkSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const force = args.includes('--force');
const dryRun = args.includes('--dry-run');
const destArgs = args.flatMap((a, i) => (a === '--dest' ? [args[i + 1]] : []));
const dests = destArgs.length ? destArgs.map((d) => resolve(d)) : [join(homedir(), '.claude', 'skills'), join(homedir(), '.agents', 'skills')];
const SKIP = new Set(['deprecated', 'misc', 'node_modules']);

function* skillDirs(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory() || SKIP.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (existsSync(join(path, 'SKILL.md'))) yield path;
    else yield* skillDirs(path);
  }
}

const skills = [...skillDirs(join(repo, 'skills'))];
const names = new Map();
for (const src of skills) {
  const name = basename(src);
  if (names.has(name)) {
    console.error(`error: two skills named "${name}": ${relative(repo, names.get(name))} and ${relative(repo, src)}`);
    process.exit(1);
  }
  names.set(name, src);
}

const isLink = (p) => {
  try {
    return lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
};
const exists = (p) => {
  try {
    lstatSync(p);
    return true;
  } catch {
    return false;
  }
};

let warnings = 0;
for (const dest of dests) {
  // A destination that resolves into this repo would write links into our own tree.
  if (existsSync(dest)) {
    const real = realpathSync(dest);
    if (real === repo || real.startsWith(repo + (process.platform === 'win32' ? '\\' : '/'))) {
      console.error(`error: ${dest} resolves into this repo (${real}). Remove it and re-run.`);
      process.exit(1);
    }
  }
  if (!dryRun) mkdirSync(dest, { recursive: true });

  for (const [name, src] of names) {
    const target = join(dest, name);
    if (exists(target) && !isLink(target)) {
      if (!force) {
        console.warn(`skipped ${name}: ${target} is a real folder (re-run with --force to replace it)`);
        warnings++;
        continue;
      }
      if (!dryRun) rmSync(target, { recursive: true, force: true });
    } else if (isLink(target) && !dryRun) {
      unlinkSync(target); // removes the link only, never the repo folder it points to
    }
    if (!dryRun) symlinkSync(src, target, process.platform === 'win32' ? 'junction' : 'dir');
    console.log(`${dryRun ? 'would link' : 'linked'} ${name} -> ${relative(repo, src)} (${dest})`);
  }
}
if (warnings) process.exitCode = 1;
