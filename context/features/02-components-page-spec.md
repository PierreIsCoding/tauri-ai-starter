# Components Page

## Overview
A showcase of every shadcn/ui component in `src/components/ui/`, in its variants, sizes and states, so a project can see the whole kit on its own theme (light and dark) in one place. It fills the **Components** view, which is already in the left panel with a placeholder `ComponentsScreen`. It is sample content like the other views and goes with `src/components/sample/` when a project replaces it. Front end only: no Rust, no saved data, nothing in `context/spec/` changes. Don't build the FigCraft copies yet (that is the shadcn toolkit work in FigCraft, after this spec).

## Requirements
- **Add two shadcn components** with `npx shadcn@latest add table select`: `src/components/ui/table.tsx` and `src/components/ui/select.tsx`. Both should build on the existing `radix-ui` package. Check `package.json` afterwards: if the CLI added any npm package, stop and ask before going on
- **`ComponentsScreen`** (`src/components/sample/ComponentsScreen.tsx`) replaces the placeholder: a `ScreenHeader` ("Components", subtitle saying these are the shadcn/ui components on the theme variables), then one `Card` per component in a grid, each with the component's name as `CardTitle` and its file as `CardDescription` (`ui/button.tsx`). Cards in alphabetical order by name, except Button and Table, which come last (Button, then Table)
- What each card shows (labels in `text-xs text-muted-foreground` above each row of examples):
  - **Button:** every `variant` (`default`, `outline`, `secondary`, `ghost`, `destructive`, `link`); every `size` (`xs`, `sm`, `default`, `lg`, and `icon-xs`, `icon-sm`, `icon`, `icon-lg` with a Lucide icon); a button with an icon before the text; disabled; invalid (`aria-invalid`)
  - **Card:** a small nested `Card` with `CardHeader`, `CardTitle`, `CardDescription`, `CardAction` (a ghost icon button), `CardContent` and `CardFooter` (two buttons)
  - **Checkbox:** unchecked, checked, disabled, invalid, each with a `Label`
  - **Dialog:** a button that opens a `Dialog` with title, description, an `Input` and footer buttons (Cancel closes it)
  - **DropdownMenu:** a button that opens a menu with a label, three items (one with a shortcut), a separator, a checkbox item (kept in local state) and a destructive item (`variant="destructive"`)
  - **Input:** default with placeholder, with a value, disabled, invalid, each with a `Label`
  - **Label:** a `Label` with a field, and one next to a disabled field
  - **Popover:** a button that opens a `Popover` with a short text and an `Input`
  - **ScrollArea:** a fixed-height `ScrollArea` with the sample item names as a list
  - **Select:** a `Select` with a placeholder and a few options (the sample types: Document, Spreadsheet, Image, Presentation), one with a value set, disabled, invalid
  - **Separator:** horizontal between two lines of text, vertical between inline links
  - **Sheet:** two buttons, opening a `Sheet` from the left and from the right, with title and description
  - **Table:** the sample items from `src/lib/sample-data.ts` with the columns **Name**, **Type**, **Size**, **Modified** (`TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, plus a `TableCaption`); Size and Modified right-aligned with `tabular-nums`; one row shown as selected (`data-state="selected"`)
  - **Textarea:** default with placeholder, disabled, invalid
  - **Toast:** buttons for `toast()`, `toast.success()`, `toast.error()` and a toast with an Undo action, using the `Toaster` already mounted in the shell
  - **Tooltip:** an icon button with a `Tooltip`
- One focusable example of each kind is enough for the focus ring: no separate "focus" state is faked
- Long cards (Button, Table) take the full grid width at the end, so the half-width cards above them pair up without gaps
- If `ComponentsScreen.tsx` grows past about 250 lines, split the cards into small files in `src/components/sample/components/` (`ButtonCard.tsx`, …); `ComponentsScreen` only lays them out
- Update `design/README.md`: add `Select` and `Table` to "shadcn/ui components without a FigCraft copy (yet)", then run `node .claude/skills/design/design-diff.mjs --components` and check it is clean
- No unit tests: there is no logic to test, and no frontend test runner

## UI Style
- Scrolls inside the main area like the other views; content up to `max-w-5xl`
- Grid: one column below `lg`, two columns from `lg`; gap as on Home
- Theme variables only, so every example works in light and dark mode
- Uses only the components in `src/components/ui/`, `ScreenHeader` and Lucide icons

## References
- `01-app-shell-spec.md` (views, `ViewScreen` in `AppShell.tsx`, `Toaster`)
- `design/README.md` (component tables)
- shadcn/ui docs: https://ui.shadcn.com/docs/components

## Notes
- The Components view (`"components"` in `View`, the `VIEWS` row in `AppSidebar.tsx` with the `LayoutList` icon, the `ViewScreen` case) already exists from the design test round; don't change it
- `table` and `select` must not add an npm package (CLAUDE.md non-negotiable 5); `radix-ui` is already installed
- Don't edit the generated files in `src/components/ui/`
- Don't change `OverviewScreen` or `HomeScreen`
