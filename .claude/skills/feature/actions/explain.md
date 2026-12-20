# Explain Action

1. Read current-feature.md and the spec to understand what was implemented
2. List changed files: `git diff main --name-status` plus `git status --short` for untracked new files. Mention lock files and current-feature.md in one line only
3. For each file created or modified, grouped by frontend (`src/`) and backend (`src-tauri/`):
   - Show the file path and whether it is new or modified
   - Give a 1-2 sentence explanation of what it does / what changed
   - Highlight key functions, components, or patterns, linked as `path:line`
4. End with how the pieces fit together, decisions made, and what's left for later
5. Use plain language and answer in the chat — don't create a file unless asked
6. In `context/features/README.md`, set the spec's Last step to `` `explain` ``

## Output Format

## Files Changed

### Frontend

**path/to/file.ts** (new)
Brief explanation of what this file does and why it was added.

### Backend

**path/to/other.rs** (modified)
What changed and why.

## How It All Connects

Brief summary of the data/control flow between these files (e.g. UI → Tauri command → Rust → markdown file).

## Decisions

Choices made and why, especially where the spec left room.

## Not Done

Anything left for later specs.
