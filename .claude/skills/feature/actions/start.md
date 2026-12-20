# Start Action

1. Read current-feature.md — verify Goals are populated and Status is "Not Started"
2. If Goals are empty, error: "Run /feature load first". If Status is "In Progress", ask before continuing
3. Run `git status` — if there are uncommitted changes, stop and ask. Exception: a changed `design/shell.figcraft` when Notes name a design draft is the draft; it comes along to the feature branch (commit it there as `NN · Name: design draft` once the branch exists)
4. Switch to `main`, then create and check out `feature/NN-short-name` (from the bold feature line under the H1 or the spec file name)
5. Set Status to "In Progress" in current-feature.md, and in context/features/README.md set Status "In progress" and Last step `` `start` ``
6. Read the full spec and the screenshots it references. If Notes name a design draft, read that page through the FigCraft MCP (reload the file first: the user may have changed it) and build the screen to it, translated as `design/README.md` says. Existing components stay as the code has them
7. List the goals, then implement them one by one — install only libraries the spec lists as approved
8. Run `npm run build` and, for Rust changes, `cargo fmt`, `cargo clippy`, `cargo test` in src-tauri/
9. Report goals met and suggest `/feature test`, then `/feature review` (and `/design-sync` after the build when the feature changed a screen). Don't commit unless asked
