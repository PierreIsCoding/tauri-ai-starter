# Complete Action

1. Verify you're on a `feature/...` branch and Status is "In Progress"
2. Run checks: `npm run build`, and in src-tauri/ `cargo fmt --check`, `cargo clippy`, `cargo test`. If any fail, stop and report
3. Show `git status` and the proposed commit message (`NN · Name`), wait for confirmation, then stage and commit
4. Switch to main and merge the feature branch with `--no-ff`. On conflicts, stop and ask
5. Delete the local feature branch (`git branch -d`)
6. Update docs:
   - current-feature.md: clear the bold feature line under `# Current Feature`, set Status to "Not Started", clear Goals and Notes (keep placeholder comments)
   - context/history.md: append `- **YYYY-MM-DD — NN · Name:** summary` as the last line. Append without reading the file (e.g. `printf '%s\n' '<line>' >> context/history.md` in Bash; the file uses LF line endings)
   - context/features/README.md: set the spec's Status to "✅ Done" and Last step to `` `complete` ``
7. Commit (current-feature.md, history.md, README.md): `chore: reset current-feature.md after completing NN · Name`
8. If a remote exists (`git remote` not empty): ask, then push main ONCE. If the feature branch was pushed before, delete it from origin. No remote → skip and say so
9. Report what was merged and suggest the next spec from the README. If the feature added or changed a screen or component and `design/` exists, suggest `/design-sync` (the user may skip it)
