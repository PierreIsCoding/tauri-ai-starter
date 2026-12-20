---
name: feature
description: Manage current feature workflow - define, load, start, test, review, explain or complete
argument-hint: define <description>|load [number] [UX]|start|test|review [light]|explain|complete
---

# Feature Workflow

Manages the full lifecycle of a feature from definition to merge.

## Working File

@context/current-feature.md

If the file content is not shown above, read `context/current-feature.md` first.

### File Structure

current-feature.md has these sections:

- `# Current Feature` - H1 heading, followed by the feature name and short description when active
- `## Status` - Not Started | In Progress | Completed
- `## Goals` - Bullet points of what success looks like
- `## Notes` - Additional context, constraints, or details from spec
Completed features are logged in `context/history.md` (append only, earliest to latest). Only `complete` touches it, by appending one line; no action needs to read it.

Keep the HTML comments (`<!-- ... -->`) under each heading when rewriting the file.

## Task

Execute the requested action: $ARGUMENTS

| Action | Description |
|--------|-------------|
| `define` | Write a new, auto-numbered feature spec from a description |
| `load` | Load a feature spec or inline description (`load 05 UX`: draft its UX in FigCraft first; without `UX`, asks when the feature changes the UI) |
| `start` | Begin implementation, create branch |
| `test` | Write and run unit tests for the feature's logic |
| `review` | Check goals met, code quality (`review light`: goals + checks only) |
| `explain` | Document what changed and why |
| `complete` | Commit, push, merge, reset |

Detailed instructions per action are in `actions/<action>.md` next to this file. Read the one for the requested action before doing anything.

If no action provided, explain the available options.

## Rules for every action

- Follow `CLAUDE.md` non-negotiables and `context/coding-standards.md`.
- Feature specs live in `context/features/`; `context/features/README.md` is the index with each spec's status and **Last step** (the latest action run on it, e.g. `` `test` ``). Every action updates that column for the current spec; an inline feature without a spec row has none.
- If a spec conflicts with `context/spec/` or `context/project-overview.md`, stop and ask — don't guess.
- Commit messages: plain message only. Never add `Co-Authored-By` or any Claude attribution.
