# Design

`design/` holds the app's design: `shell.figcraft`, a [FigCraft](https://getartcraft.com/apps/figcraft) file that matches the app as built, and `renders/`, PNGs of its pages.

FigCraft is for **layout**: how screens and panels are arranged, their sizes and spacing, and what goes where. The **components** are owned by the code: the shadcn/ui components in `src/components/ui/` and the app's components built on them. Their copies in FigCraft only mirror the code so layouts look right.

How the design, the code and the skills fit together, with diagrams: [WORKFLOW.md](../WORKFLOW.md).

The loop:

1. Open `design/shell.figcraft` in FigCraft and change the layout.
2. Save it and export the renders (see below).
3. Run `/design` in Claude Code.
4. Claude reads the design through the FigCraft MCP, finds what changed and carries layout changes into the code using the mapping below.
5. Check the result in `npm run tauri dev`, then commit the design, the renders and the code together.

## Building a feature

A feature can go through the design first when its layout matters. The draft is opt-in, because building a screen through the FigCraft MCP costs a lot of tokens:

1. `/feature define <description>` writes the spec (`context/features/NN-…-spec.md`, numbered automatically); read it and adjust.
2. `/feature load 05 UX` (with your feature's number) writes the goals and drafts the screen in FigCraft, on a page of its own named after the feature (`NN · Name`), from the existing components. Plain `/feature load 05` asks in a selection menu whether to draft the UX when the feature changes the UI; answer no to go straight to code.
3. Review the draft and change the layout in FigCraft; save.
4. `/feature start` builds the screen to the draft.
5. After the build, `/design-sync` brings the design up to date with the code: the screen moves onto the Shell page, new components get their copies, and the renders and the mapping below are updated. It's optional: skip it when you don't need the design file to follow.

## Who owns what

| Owner | What | A change in FigCraft |
| --- | --- | --- |
| Code | Components (first table below) | Is **not** carried into the app. `/design` reports it and sets the FigCraft copy back to match the code. |
| Design | Layout (second table below) and the Theme variables | Is carried into the app by `/design`. |
| Design, when the user says so | A new custom component | Only when the user asks for it, through `/feature define` first. |

`/design-sync` goes the other way: it makes the FigCraft file match the code, including the components.

To change a component, change the code (or add a shadcn/ui component with `npx shadcn@latest add`), then update its copy in FigCraft to match.

## Pages

- **Components**: every component, one main per name, states as variants. Also `ScreenTemplate`, a design-only helper for drafts (see below).
- **Shell**: whole windows built from instances: `Home`, `Item`, `Settings` (Light) and `Item (Dark)`.
- **Components screen**: the app's Components view, every component in use: `Components` (Light) and `Components (Dark)`.

## Mapping

These tables are the contract between the design and the code. A name on the left is the FigCraft name; the file on the right is its React counterpart.

### Components (owned by the code)

| FigCraft | Variants | React |
| --- | --- | --- |
| `Button` | `variant=default`, `outline`, `secondary`, `ghost`, `destructive`, `link`; `size=default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`; `state=default`, `hover`, `focus`, `disabled` (the states at `size=default` only) | `src/components/ui/button.tsx` |
| `Input` | `state=default`, `focus`, `disabled`, `invalid` | `src/components/ui/input.tsx` |
| `Textarea` | `state=default`, `focus`, `disabled`, `invalid` | `src/components/ui/textarea.tsx` |
| `Checkbox` | `checked=false`, `true`; `state=default`, `focus`, `disabled`, `invalid` | `src/components/ui/checkbox.tsx` |
| `Card` (`CardHeader`, `CardTitles`, `CardAction`, `CardContent`, `CardFooter`) | `footer=false`, `true`; `showAction`, `showDescription` | `src/components/ui/card.tsx` |
| `Label` | | `src/components/ui/label.tsx` |
| `Separator` | `orientation=horizontal`, `vertical` | `src/components/ui/separator.tsx` |
| `DropdownMenu` (the open panel, built from the items below) | | `DropdownMenuContent` in `src/components/ui/dropdown-menu.tsx` |
| `DropdownMenuItem` | `variant=default`, `destructive`; `state=default`, `focus`; `showIcon`, `showShortcut`, `icon` | `DropdownMenuItem` (with `DropdownMenuShortcut`) in `src/components/ui/dropdown-menu.tsx` |
| `DropdownMenuCheckboxItem` | `checked=false`, `true` | `DropdownMenuCheckboxItem` in `src/components/ui/dropdown-menu.tsx` |
| `DropdownMenuLabel` | | `DropdownMenuLabel` in `src/components/ui/dropdown-menu.tsx` |
| `DropdownMenuSeparator` | | `DropdownMenuSeparator` in `src/components/ui/dropdown-menu.tsx` |
| `Select` (the trigger) | `state=default`, `focus`, `disabled`, `invalid`; `placeholder=true`, `false` | `SelectTrigger` with `SelectValue` in `src/components/ui/select.tsx` |
| `SelectContent` (the open list) | | `SelectContent` in `src/components/ui/select.tsx` |
| `SelectItem` | `selected=false`, `true`; `state=default`, `focus` | `SelectItem` in `src/components/ui/select.tsx` |
| `Table` (`TableCaption`) | | `src/components/ui/table.tsx` |
| `TableHeader` | | `TableHeader` with `TableHead` cells in `src/components/ui/table.tsx` |
| `TableRow` | `state=default`, `hover`, `selected` | `TableRow` with `TableCell` cells in `src/components/ui/table.tsx` |
| `Dialog` (`DialogFooter`, `DialogClose`) | | `DialogContent` in `src/components/ui/dialog.tsx` |
| `Sheet` | `side=left`, `right` | `SheetContent` in `src/components/ui/sheet.tsx` |
| `Popover` | | `PopoverContent` in `src/components/ui/popover.tsx` |
| `Tooltip` | | `TooltipContent` in `src/components/ui/tooltip.tsx` |
| `Toast` | `type=default`, `success`, `error`; `showAction` | a Sonner toast, styled by `src/components/ui/sonner.tsx` |
| `IconButton` | `active=false`, `true` | `src/components/layout/IconButton.tsx` |
| `Logo` | | `src/components/layout/Logo.tsx` |
| `ViewRow` | `active=false`, `true` | the `VIEWS` row button in `src/components/layout/AppSidebar.tsx` |
| `FolderRow` | | `FolderRow` in `src/components/layout/AppSidebar.tsx` |
| `ItemRow` | `active=false`, `true` | `ItemRow` in `src/components/layout/AppSidebar.tsx` |
| `FilterInput` | | `src/components/layout/FilterInput.tsx` |
| `Tab` | `active=true/false`, `preview=true/false` | `TabItem` in `src/components/layout/TabStrip.tsx` |
| `ScreenHeader` | | `src/components/layout/ScreenHeader.tsx` |
| `Icon/<Name>` | | the [Lucide](https://lucide.dev/icons) icon `<Name>` from `lucide-react` (`Icon/PanelRight` → `PanelRight`) |

### shadcn/ui components without a FigCraft copy (yet)

In the code, but with no copy on the Components page, so a design can't place them yet. When one gets a copy, move its row to the table above.

| Code name | React |
| --- | --- |
| `ScrollArea` | `src/components/ui/scroll-area.tsx` (a design draws the scrolled content clipped by its frame) |

Check that the design, these tables and `src/components/ui/` are in step (run it after `npx shadcn@latest add` too):

```sh
node .claude/skills/design/design-diff.mjs --components
```

### Layout (owned by the design)

Arrangement, sizes, spacing, order, backgrounds and borders, and which components and icons go where. The components placed in them stay as the code has them.

| FigCraft | Variants | React |
| --- | --- | --- |
| Shell frames (`Home`, `Item`, …) | | the whole window: `src/components/layout/AppShell.tsx` |
| `TopBar` | | `src/components/layout/TopBar.tsx` |
| `LeftPanel` (`Views`, `Items`) | | `src/components/layout/AppSidebar.tsx`; its width, border and background: the left `<aside>` in `src/components/layout/AppShell.tsx` |
| `MainArea` | `screen=item`, `home`, `settings` | the `<main>` element in `src/components/layout/AppShell.tsx` |
| `TabStrip` | | `TabStrip` in `src/components/layout/TabStrip.tsx` |
| `RightPanel` | `selected=false`, `true` | the right `<aside>` in `src/components/layout/AppShell.tsx`; its content: `src/components/sample/ItemDetails.tsx` |
| `HomeScreen` | | `src/components/sample/HomeScreen.tsx` |
| `ItemScreen` | | `src/components/sample/ItemScreen.tsx` |
| `SettingsScreen` | | `src/components/settings/SettingsScreen.tsx` |
| `LibrariesCard` | | `src/components/settings/LibrariesCard.tsx` |
| `AuthorCard` | | `src/components/settings/AuthorCard.tsx` |
| Components screen frames (`Components`, `Components (Dark)`) and their `ComponentsScreen` | | `src/components/sample/ComponentsScreen.tsx`; each card: `ShowcaseCard` and `Example` in `src/components/sample/components/Showcase.tsx`, the examples in the `*Card(s).tsx` files next to it |

### Design-only helpers (no React counterpart)

| FigCraft | Properties | Use |
| --- | --- | --- |
| `ScreenTemplate` | `content` (slot), `showRightPanel` | A whole 1280×800 window: `TopBar`, `LeftPanel`, the main area (muted background, 28/24 padding) and `RightPanel`. A draft places an instance and fills only `content`, so the window isn't rebuilt layer by layer. `/design` and `/design-sync` don't map it to code. |

### Variables

The **Theme** collection has the modes **Light** and **Dark**. Each variable has the name of a CSS variable in `src/index.css` without the `--`: Light is the value in `:root`, Dark the value in `.dark`.

| FigCraft | CSS |
| --- | --- |
| `background`, `foreground` | `--background`, `--foreground` |
| `card`, `card-foreground` | `--card`, `--card-foreground` |
| `popover`, `popover-foreground` | `--popover`, `--popover-foreground` |
| `primary`, `primary-foreground` | `--primary`, `--primary-foreground` |
| `secondary`, `secondary-foreground` | `--secondary`, `--secondary-foreground` |
| `muted`, `muted-foreground` | `--muted`, `--muted-foreground` |
| `accent`, `accent-foreground` | `--accent`, `--accent-foreground` |
| `destructive` | `--destructive` |
| `border`, `input`, `ring` | `--border`, `--input`, `--ring` |
| `chart-1` … `chart-5` | `--chart-1` … `--chart-5` |
| `sidebar`, `sidebar-foreground`, `sidebar-primary`, `sidebar-primary-foreground`, `sidebar-accent`, `sidebar-accent-foreground`, `sidebar-border`, `sidebar-ring` | the `--sidebar-*` variables with the same names |
| `radius` (px, `10` = `0.625rem`) | `--radius` (in rem; `--radius-sm` … `--radius-4xl` follow from it) |
| `radius-sm` … `radius-4xl` (px) | `--radius-sm` … `--radius-4xl`: worked out from `radius` in the CSS (× 0.6, 0.8, 1, 1.4, 1.8, 2.2, 2.6), never written to it. `radius-lg` is linked to `radius`; FigCraft can't calculate the others, so after changing `radius`, set them to the new products. Corners use these (`rounded-lg` → `radius-lg`) |

### Styles

Text and effect styles carry Tailwind's classes into FigCraft; they are read, never written to the code.

| FigCraft | Tailwind |
| --- | --- |
| `text-xs/Regular` … `text-2xl/SemiBold` (sizes `xs`, `sm`, `base`, `lg`, `2xl`; weights Regular, Medium, SemiBold) | `text-<size>` with `font-normal`, `font-medium`, `font-semibold` |
| `text-base/Bold` | `text-base font-bold` (the active tab name) |
| `… tight`, `… snug`, `… relaxed`, `… none` | the same with `tracking-tight`, `leading-snug`, `leading-relaxed`, `leading-none` |
| `shadow-sm`, `shadow-md`, `shadow-lg` | `shadow-sm`, `shadow-md`, `shadow-lg` |
| `ring`, `ring-invalid` | the focus ring (`ring-3 ring-ring/50`) and the invalid ring (`ring-3 ring-destructive/20`), Light values |

FigCraft stores colours as sRGB (hex, with alpha); `src/index.css` writes them as `oklch(…)`. A changed colour is converted to `oklch` with the same alpha (`#FFFFFF1A` → `oklch(1 0 0 / 10%)`). An unchanged one stays as written in the CSS, even if its hex differs by a rounding step.

**Not in the design file:** the font (Geist, set in `src/index.css`; FigCraft draws a fallback font when Geist isn't installed). The file paths on the Components screen are `<code>`, drawn in Consolas 14/20 (the system monospace font on Windows), with no text style. `Toast` text uses no text style: Sonner sets its own sizes (13 and 12 px), not Tailwind's. The `state` variants (hover, focus, disabled, invalid) mirror the shadcn/ui classes in their Light values; Dark-only tweaks (`dark:bg-input/30` and the like) are not drawn.

## Rules for designers

- Change layout and variables freely: arrangement, sizes, spacing, order, colours.
- Don't restyle components in FigCraft: those edits are not carried into the app. Change the component in the code, then match its FigCraft copy.
- Keep the names. A renamed component or variable breaks the mapping; rename it in the code at the same time, or not at all.
- Put new screens on a page of their own, not on Components or Shell.
- A new custom component only when you mean to build it in the code (tell Claude). Name it the way the code should name it (`PascalCase`, e.g. `ProjectCard`), and its variants as `property=value` (`active=true`).
- Colours come from the Theme variables. A colour not bound to a variable has no place to go in the code.
- Icons are Lucide icons, named `Icon/<LucideName>`.

## Renders

`renders/` holds a PNG of each page, committed so the design can be seen without FigCraft and git history shows visual changes. After changing the design, export them again from the project root:

```sh
figcraft-cli render design/shell.figcraft --page Components -o design/renders/Components.png --scale 2
figcraft-cli render design/shell.figcraft --page Shell -o design/renders/Shell.png --scale 2
figcraft-cli render design/shell.figcraft --page "Components screen" -o "design/renders/Components screen.png" --scale 2
```

Add a line for each new page (`design/renders/<Page>.png`).

## FigCraft MCP

`.mcp.json` at the project root starts `figcraft-cli mcp`, which may read and write only in `design/`. It runs `$FIGCRAFT_CLI` when that environment variable is set, else `figcraft-cli` from the PATH. On Windows the CLI is usually not on the PATH; set the variable once (then restart Claude Code):

```powershell
[Environment]::SetEnvironmentVariable("FIGCRAFT_CLI", "C:\Program Files\ArtCraft\FigCraft\figcraft-cli.exe", "User")
```

With AI agents turned off in FigCraft (Preferences › AI agents), the server works headless: Claude edits the file on disk, and FigCraft shows the change when you reopen it. To watch Claude work in the FigCraft window instead, turn AI agents on and set its agent folders to this project's `design/` folder: calls then go to the open window. While AI agents are on, the window refuses every call if its agent folders lie outside `design/`; fix the folders, or turn AI agents off.
