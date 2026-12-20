# <App name>

<One sentence: what the app does and for whom.> Tauri 2 (Rust) + React 19 + TypeScript + Vite + Tailwind CSS v4 + shadcn/ui. Data is plain Markdown files, no database.

## Read first

- `context/project-overview.md` — the product, principles, file formats and decisions (source of truth)
- `context/coding-standards.md` — how code is written here
- `context/current-feature.md` — what is being built right now
- `context/spec/` — file-format contracts (`library-layout.md` and any the project adds). Code must follow them exactly.
- `context/features/` — feature specs in build order; `context/features/README.md` is the index
- `context/screenshots/` — UI reference; open only the ones a feature needs
- `design/README.md` — design ↔ code mapping for `design/shell.figcraft`

## Non-negotiables

1. **Markdown is the source of truth** (or the files the user chose). Any cache must be rebuildable and disposable.
2. **Preserve formatting.** Rewriting a file changes only what the edit touches; unknown lines and fields are kept.
3. **Speed is the product.** The UI never waits on the network or AI.
4. **Tauri 2 only.** Tauri 1 examples and APIs don't work.
5. **No new libraries** (npm or Cargo) without asking first.

<!-- Add this project's rules here. Example of what a project rule looks like:
6. **Real files are sacred.** Never move, rename or delete the user's own files and folders that the app links to. The app's own data is ours to create, change and delete. Write only to locations the user chose.
-->

## Commands

- `npm run tauri dev` — run the app (Vite on port 1420 + Rust)
- `npm run build` — type-check and build the frontend
- `cargo test`, `cargo fmt`, `cargo clippy` — run inside `src-tauri/`
- `npx shadcn@latest add <component>` — add a shadcn/ui component

## Workflow

- New features start with `/feature define <description>`: it writes the next numbered spec in `context/features/` for review.
- Work one feature spec at a time. Before starting, copy its goal into `context/current-feature.md` and set Status to In Progress.
- When done: Status Completed, append a dated line to `context/history.md` (append only, don't read it), mark the spec done in `context/features/README.md`.
- If a spec conflicts with `context/spec/` or the overview, stop and ask — don't guess.
- Design: layout changes start from `design/`; the mapping in `design/README.md` is the contract. `/design` carries layout and theme changes into the code. Components are owned by the code (shadcn/ui and the app's own): a component edited in FigCraft is never carried back; build a custom component only when the user asks. A screen is drafted in FigCraft only when asked (`/feature load <number> UX`, or yes to the question `load` asks when a feature changes the UI); `/design-sync` brings the design up to date after a build, when the user asks.
