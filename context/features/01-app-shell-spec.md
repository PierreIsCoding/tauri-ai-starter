# App Shell

## Overview
The app layout every later feature builds on: top bar, resizable left panel, main area and resizable right panel, plus views in the left panel, tabs and a Settings screen. Screens switch with simple React state — no router. All content is placeholder content from `src/lib/sample-data.ts` and `src/components/sample/`, to be replaced by the project's own. Settings and the library folder follow `context/spec/library-layout.md`.

## Requirements
- Layout components in `src/components/layout/`: `AppShell.tsx` (puts it together), `TopBar.tsx`, `AppSidebar.tsx` (left panel), `PanelResizeHandle.tsx`, `TabStrip.tsx`
- **Top bar:** `Logo` (icon + app name) on the left, which goes back to Home; on the right: right-panel toggle (`PanelRight` icon, highlighted when open), light/dark toggle (`Moon` in light, `Sun` in dark), Settings (`Settings` cog, highlighted while Settings is open)
- **Left panel:** a **Views** section with three example screens — **Home**, **Overview** and **Activity** (`VIEWS` in `AppSidebar.tsx`, type `View` in `src/types/view.ts`); the one on screen is highlighted. Below it, under **Items**, a `FilterInput`, then a placeholder tree from `src/lib/sample-data.ts`: 3 folders with a few items each. Folders expand and collapse; clicking an item selects it (highlighted). The filter shows only items whose name contains the text (ignoring letter case), with their folders open
- **Main area:**
  - No library folder chosen yet: `NoLibraryNotice` with a **Choose folder** button (dialog plugin), same as in Settings
  - Nothing selected: the chosen view (`ViewScreen` in `AppShell.tsx`); choosing a view clears the selection. The logo goes to Home
    - **Home** (`HomeScreen`, the start view) shows the shadcn style — a title, a `Card` with text, a row of buttons (`default`, `outline`, `ghost`, `destructive`; the destructive one opens a `ConfirmDialog`), an `Input` and a `Checkbox`, with a `TabList` to switch to an About card
    - **Overview** (`OverviewScreen`): every item in a table (name, folder, type, owner, modified); clicking a row shows the item
    - **Activity** (`ActivityScreen`): the items grouped by the month they changed, newest first; clicking an entry shows the item
  - An item selected: its name and a short placeholder text (`ItemScreen`) in a white card that scrolls inside (`CardScreen` in `ScreenFrame.tsx`)
- **Right panel:** details of the selected item — name, type and a few placeholder facts — or "Nothing selected" (`ItemDetails`). Shown and hidden with the top-bar toggle; open by default. Whether it is open is saved as `rightPanelOpen` in `config.json`
- **Resizable panels:** the left and right panels are resized by dragging a `PanelResizeHandle` (or with the arrow keys, Home and End when it has focus; double-click or Enter gives the default width). Widths are kept within their limits, the main area keeps at least 360 px, and the widths are saved as `panelWidths` in `config.json` (`usePanelWidths`, `src/lib/panel-widths.ts`). The saved widths are read before the first paint, so the panels don't jump
- **Tabs:** selecting an item opens it in a **preview tab** (italic) in the `TabStrip` above the main area; selecting another item replaces the preview tab, so there is at most one. Opening an item (double-click, or Enter on an item) or double-clicking its tab keeps it as a normal tab; a new tab goes right of the active one, and an item already open keeps its tab. The active tab is the selected item's; the strip shows only while a tab is active (not on a view or Settings, and only with a library chosen). Tabs are folder tabs: the active tab joins the white card below it (it covers the card's top border). Tabs close with their ×, the middle mouse button or Ctrl+W (closing the active tab shows its right neighbour, else its left one, else Home); Ctrl+Tab and Ctrl+Shift+Tab go to the next and previous tab; right-click opens `TabMenu` (Close All, Close Others). Each tab remembers its scroll position. The open tabs and the active one are saved as `openTabs` in `config.json` and come back on start, all as normal tabs (whether one was a preview isn't saved); tabs of items that no longer exist are dropped. Tab code is kept separate (`useTabs`, `useTabKeys`, `useTabScroll`, `src/lib/tabs.ts`, `TabStrip`, `TabMenu`, code marked `TABS` in `AppShell.tsx`) so it can be removed: `SETUP.md` lists the steps
- **Settings screen** (`src/components/settings/SettingsScreen.tsx`), opened and closed with the cog, covering the main area; choosing a view or an item closes it:
  - `LibrariesCard`: **Library folder** — shows the chosen folder, **Choose folder…** opens the folder dialog
  - `AuthorCard`: **Your name** — an example setting saved as `author` in `settings.md` when the field loses focus or on Enter; disabled until a library folder is chosen
- **Dark mode:** the top-bar toggle switches between light and dark with `next-themes` (`ThemeProvider` in `App.tsx`) and the dark variables in `src/index.css`. Light by default; the choice is saved as `theme` in `config.json` and restored on start
- **Narrow window** (below `md`): the left panel becomes a left-side `Sheet`, opened from a menu button in the top bar (selecting an item closes it); the right panel becomes a right-side `Sheet`, opened by the same top-bar toggle. Opening the sheet doesn't change `rightPanelOpen`
- Keep the `Toaster` mounted once in the shell; errors from commands show as toasts

## UI Style
- Light theme by default; every colour comes from the theme variables in `src/index.css`, never fixed colours, so dark mode works everywhere
- Left panel slightly off the background (`bg-sidebar`), main area on `bg-muted/40`, thin borders, Geist font
- Logo: a rounded square in `primary` with a white Lucide `AppWindow` icon, followed by the app name

## Notes
- Rust commands live in `src-tauri/src/settings.rs`; command wrappers in `src/lib/commands/settings.ts`
- Plugins: `tauri-plugin-dialog` (folder picker) and `tauri-plugin-opener`
- Don't use the shadcn `sidebar` block; a plain flex layout is enough
