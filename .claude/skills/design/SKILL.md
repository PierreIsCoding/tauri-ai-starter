---
name: design
description: Carry layout and theme changes from the FigCraft design (design/shell.figcraft) into the app's code
argument-hint: "[what changed, optional]"
---

# Design Workflow

Carries layout and theme changes made in `design/shell.figcraft` into the code. The mapping in `design/README.md` is the contract: read it first, every time.

**The code owns the components.** The shadcn/ui components and the app's components built on them (the "owned by the code" table) are the source of truth in the code. An edit to one of them in FigCraft is never carried into the app: it is reported and its FigCraft copy is set back to match the code. FigCraft owns layout and the Theme variables. A new custom component is built only when the user asks for it.

If the user said what changed ($ARGUMENTS), start there, but still check the rest of the file for other changes.

## Steps

1. **Find what changed.** Keep it cheap: read the diff, then only the layers it names.
   - `git status --short design/`. If `design/shell.figcraft` is unchanged: when the user said they changed something, the edits are most likely unsaved in the FigCraft window: ask them to save (Ctrl+S) and run `/design` again. Otherwise say nothing changed and stop.
   - Run `node .claude/skills/design/design-diff.mjs`. It compares the working copy with the last commit and prints only the changes: variables per mode (as hex), pages, and each added, removed or changed layer with its path (`Components / Button / variant=outline (id 92)`) and the changed properties. Geometry FigCraft computes (text reflow, auto layout) is left out and counted; `--all` lists it. To compare other versions, pass two files: `node .claude/skills/design/design-diff.mjs OLD.figcraft NEW.figcraft`.
   - When the diff adds or removes a main component, also run `node .claude/skills/design/design-diff.mjs --components`: it lists components missing from the design, the mapping or `src/components/ui/`. A shadcn/ui component from the "without a FigCraft copy" table placed in a design has no copy yet: report it.
   - Only when the diff doesn't say enough (a new screen, a moved layer): `open_file` on `design/shell.figcraft` with `reload`, then `get_node` on the ids the diff names, with `fields` limited to what you need (e.g. `name`, `layout`, `sizing`, `fills`, `boundVariables`) or `outline: true`. Don't run `inspect_document` with `allPages` or `variable.list`: the diff already has them.
   - Compare with the code, not with memory: variables against `src/index.css` (`:root` = Light, `.dark` = Dark), layout against its React file from the mapping.
   - Without Node or the MCP, use the renders in `design/renders/` (open the old and new PNG), and say so in the report: a render shows that something changed, not its exact value.
   - List the changes before editing anything.

2. **Translate each change through the mapping.**
   - A variable → its CSS variable in `src/index.css`, in the right mode. Convert the colour to `oklch(…)` with the same alpha; leave unchanged variables exactly as written, even when the hex differs by a rounding step.
   - `radius` → `--radius` in rem (px ÷ 16).
   - A component owned by the code (button, input, rows, tab…) → don't change the code. Report the edit, and set the FigCraft copy back to match the code (through the MCP, then `save_file`) once the user agrees.
   - Layout (owned by the design) → its React file. Change only what the design changed (arrangement, sizes, spacing, order, backgrounds, borders, which components and icons go where), with Tailwind classes and theme variables. The components placed in it stay as they are.
   - An icon → the Lucide icon of the same name from `lucide-react`.
   - A page named after a feature (`NN · Name`, see `/feature load`) is a design draft waiting for `/feature start`: leave it alone.
   - `ScreenTemplate` is a design-only helper for drafts (see "Design-only helpers" in `design/README.md`): no code to change. When a change to the shell (`TopBar`, `LeftPanel`, `MainArea` padding or background, `RightPanel`) doesn't reach it on its own, make its copy match.
   - A new component or screen, or a component on any other page than Components and Shell → don't build it. Ask whether the user means it as a custom component or screen to build; if so, suggest `/feature define` with a description taken from the design, and stop for the user.
   - A renamed or deleted component or variable → ask before renaming or deleting anything in the code.

3. **Make the changes.**
   - Use the existing shadcn/ui components and theme variables. A colour that isn't a Theme variable has no place in the code: ask whether it should become one.
   - FigCraft's Dev Mode code and exported CSS are hints only. Never paste them in.
   - Pixel values become the nearest Tailwind step (`12px` → `3`); report any that don't fit.
   - No new libraries, and nothing outside what the design changed.

4. **Check.** Run `npm run build`; fix type errors you caused.

5. **Report.**
   - What changed: each design change → the file and what was done.
   - Component edits that were not carried into the app, and whether their FigCraft copies were set back.
   - What couldn't be translated, and why.
   - Ask the user to check in `npm run tauri dev` (Light and Dark), and to export the renders if they haven't (`design/README.md`, Renders).

Commit messages: plain message only, never add Co-Authored-By or any Claude attribution. Commit only when the user asks.
