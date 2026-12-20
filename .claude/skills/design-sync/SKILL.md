---
name: design-sync
description: Bring the FigCraft design (design/shell.figcraft) up to date with the code after a feature build
argument-hint: "[feature number or name, optional]"
---

# Design Sync

The other direction from `/design`: makes `design/shell.figcraft` match the code after a feature was built, so the design file stays a true picture of the app. Run it when the user asks; it is never run automatically, and skipping it is fine.

The mapping in `design/README.md` is the contract: read it first, every time. This skill changes the design file, the renders and `design/README.md`, never the code. Where design and code disagree, the code wins here.

If the user named a feature ($ARGUMENTS), start from its spec and branch or merge commit; otherwise from what changed since the design was last committed.

## Keep it cheap

Building in FigCraft through the MCP costs the most tokens of any skill. Read only what you need: `get_node` with `fields` or `outline: true` on the layers you'll change, never `inspect_document` with `allPages`; build with `batch` where possible; check each changed frame with one `screenshot` at the end, not after every step. `node .claude/skills/design/design-diff.mjs` shows what the design itself changed since its last commit. Run `node .claude/skills/design/design-diff.mjs --components` before and after: it lists components missing from the design, from the mapping in `design/README.md` or from `src/components/ui/`; when you add a copy of a shadcn/ui component, move its row out of the "without a FigCraft copy" table.

## Steps

1. **Find what changed in the code.**
   - The last design commit: `git log -1 --format=%H -- design/shell.figcraft`. What changed in the code since: `git diff --stat <that>..HEAD -- src/` plus uncommitted work (`git status`).
   - New screens and views: `src/types/view.ts`, `VIEWS` in `src/components/layout/AppSidebar.tsx`, the `case`s of `ViewScreen` in `src/components/layout/AppShell.tsx`.
   - New or changed components and layout files, sorted by the mapping: owned by the code, or layout. A component that isn't in the mapping yet is new.
   - Changed theme values in `src/index.css`.
   - A design draft: a page named after the feature (`NN · Name`), see `/feature load <number> UX`.
   - List what will change in the design before editing it. If nothing needs syncing, say so and stop.

2. **Update the design through the FigCraft MCP.** `open_file` on `design/shell.figcraft` with `reload`. If `git status` shows the file changed since its last commit, the user has design work in progress: ask before going on.
   - **New screen** → a screen component on the Components page, named as its React component (`ProjectsScreen`); a `screen=<name>` variant on `MainArea`; a window frame on the Shell page named after the view (`Projects`), built like the others (`TopBar` and `body` with `LeftPanel`, `MainArea`, `RightPanel` instances). Build from the code as it is now, starting from the draft page when there is one (a draft is a `ScreenTemplate` instance: its `content` slot holds the screen to move into the screen component; the Shell window itself is built as above, not from `ScreenTemplate`); then ask before deleting the draft page.
   - **Changed layout** → change the matching layout component or frame to match the code. A change to the main area's padding or background goes into `ScreenTemplate`'s `main` frame too (TopBar, LeftPanel and RightPanel are instances there and follow on their own).
   - **New or changed component** → add or update its main on the Components page: named as in the code, states as variants (`property=value`), colours bound to Theme variables, icons as instances of `Icon/<LucideName>` (import a new Lucide icon's SVG as a component first).
   - **Changed theme value** → set the variable in the right mode (`:root` = Light, `.dark` = Dark), converted from `oklch` to sRGB.
   - Use instances of the existing components, never copies; auto layout instead of fixed positions; nothing the code doesn't have.

3. **Check.** `screenshot` each changed component and frame and compare it with the app (ask the user for a screenshot of `npm run tauri dev` when the difference matters). Then `save_file`.

4. **Renders and mapping.**
   - Render each changed page: the commands in `design/README.md` (Renders), plus a line there for a new page.
   - `design/README.md`: add a row for each new component or screen to the right table (owned by the code, or layout), and remove rows for deleted ones.

5. **Report.** What changed in the design (each item → the component or frame), anything left out and why, and the renders made. Commit only when the user asks.

Commit messages: plain message only, never add Co-Authored-By or any Claude attribution.
