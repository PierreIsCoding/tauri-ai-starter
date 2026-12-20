# Review Action

`review light` (for small or well-tested features): use current-feature.md's Goals and skip the full spec. Instead of reading the whole diff, take `git diff --stat main...HEAD` plus `git status`, and open only the files a goal needs. Run the checks (step 3), mark each goal ✅/⚠️/❌, and do steps 5–7. Skip the bug, scope and leftover hunt in step 4.

1. Read current-feature.md and the full spec to understand the goals
2. Review all changes for this feature: `git diff main...HEAD` plus uncommitted work (`git diff`, `git status`)
3. Run checks: `npm run build`, and in src-tauri/ `cargo fmt --check`, `cargo clippy`, `cargo test`
4. Check for:
   - ✅ Goals met / ⚠️ partial / ❌ missing — per goal, with the file that shows it
   - 🐛 Bugs and code quality issues, against CLAUDE.md non-negotiables, context/coding-standards.md and the context/spec/ contracts the feature touches
   - 🚫 Scope creep (code beyond goals) and unapproved libraries
   - 🧹 Leftover debug code, dead code, TODOs
5. In `context/features/README.md`, set the spec's Last step to `` `review` ``
6. Report: goals, check results, then findings ranked most severe first
7. Final verdict: Ready to complete or needs changes. Don't fix anything unless asked
