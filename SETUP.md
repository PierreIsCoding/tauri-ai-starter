# Setting up a new project

A checklist for starting a new app from this template. Tick the steps in order.

## 0. Create the repo

On GitHub, click **[Use this template](https://github.com/PierreIsCoding/tauri-ai-starter/generate)** on the template repo, then clone your new repo. Or, with the GitHub CLI:

```sh
gh repo create my-app --template PierreIsCoding/tauri-ai-starter --private --clone
cd my-app
npm install
```

## 1. Rename

Use the new project's names (below: `my-app`, `my_app_lib`, `My App`).

| Where | From | To |
| --- | --- | --- |
| `package.json` `name` | `tauri-ai-starter` | `my-app` |
| `src-tauri/Cargo.toml` package `name` | `tauri-ai-starter` | `my-app` |
| `src-tauri/Cargo.toml` `[lib] name` and `src-tauri/src/main.rs` | `tauri_ai_starter_lib` | `my_app_lib` |
| `src-tauri/tauri.conf.json` `productName` and window `title` | `Tauri AI Starter` | `My App` |
| `src-tauri/tauri.conf.json` `identifier` | `com.tauri-ai-starter.app` | e.g. `com.yourname.my-app` |
| `index.html` `<title>` | `Tauri AI Starter` | `My App` |
| `src/components/layout/Logo.tsx` | icon + `Tauri AI Starter` | your logo and name |
| `design/shell.figcraft`, the `Logo` component | `Tauri AI Starter` | `My App` (in FigCraft, or ask Claude), then export the renders again (`design/README.md`, Renders) |
| `src-tauri/icons/` | placeholder "TA" icons | replace `src-tauri/icons/source.png` (1024×1024 PNG), then run `npm run tauri icon src-tauri/icons/source.png` |
| `README.md` | template README | your project's README: rewrite the top (name, description, pictures) and keep the **How you work** section, which explains the workflow to anyone who opens the repo |
| `docs/images/` | the template's screenshots | your app's screenshots, or delete the folder and the pictures in `README.md` |

Then search the whole folder (ignoring letter case) for `tauri-ai-starter`, `tauri_ai_starter` and `Tauri AI Starter`: no hits should be left outside `node_modules` and `src-tauri/target`. The search can't find the name in `design/shell.figcraft` (it is a compressed file), so check that one in FigCraft.

## 2. Describe the project

- `CLAUDE.md`: the title, the one-sentence description, and the project's own rules under Non-negotiables.
- `context/project-overview.md`: fill in each section (the HTML comments say what goes there).
- `context/screenshots/`: add UI references, if you have them.
- If the project's data isn't plain Markdown, or its structure differs from the template's: first make the rules in `CLAUDE.md` (the stack line, Non-negotiables) and `context/coding-standards.md` match it, and add the project's own file contract in `context/spec/` (keep `library-layout.md` for the settings files). Otherwise Claude stops at every clash and asks.
- Pick words that don't clash with the template's own: Library (the settings folder), Theme (light/dark), View (the left panel's screens).

## 3. First feature spec

- `context/features/01-app-shell-spec.md` describes the template's shell. Keep it (marked ✅ Done in `context/features/README.md`) if you build on the shell, or replace it with the project's own first spec.
- `context/spec/library-layout.md` describes `config.json` and `settings.md`. Change it before the code when you add or remove settings.
- Replace the placeholder content: `src/lib/sample-data.ts` and `src/components/sample/` (the Home, Overview and Activity views, the item screen and item details).
- Screens of your own in the left panel's **Views**: add the name to `View` in `src/types/view.ts`, an entry (label and Lucide icon) to `VIEWS` in `src/components/layout/AppSidebar.tsx`, and a `case` in `ViewScreen` at the end of `src/components/layout/AppShell.tsx`. TypeScript points out each place you missed.

## 4. Remove tabs (optional)

1. Delete these files:
   - `src/components/layout/TabStrip.tsx`
   - `src/components/layout/TabMenu.tsx`
   - `src/hooks/useTabs.ts`
   - `src/hooks/useTabKeys.ts`
   - `src/hooks/useTabScroll.ts`
   - `src/lib/tabs.ts`
   - `src/types/tabs.ts`
2. In `src/components/layout/AppShell.tsx`, remove the code marked with `TABS` comments:
   - the imports of `TabStrip`, `useTabKeys`, `useTabs`, `useTabScroll`, `findTab` / `neighbourTab` / `tabAfterClose` and `TabMemory`, plus `useRef` (from `react`) and `type SampleItem`, which are then unused;
   - the block from the `TABS: the active tab` comment to the end of `useTabKeys(...)`;
   - `selectItem`: remove its `tabs.open(id, true);` line, so it only calls `select(id)`;
   - `AppSidebar`'s `onOpen`: replace it with `onOpen={select}`;
   - the item branch: replace the `memory` line and `<ItemContent … />` with `<CardScreen><ItemScreen item={item} /></CardScreen>`;
   - the `<TabStrip … />` element in `<main>`;
   - the `ItemContent` component and its props at the end of the file.
3. In `src/lib/commands/settings.ts`, remove `getOpenTabs`, `setOpenTabs` and the `OpenTabs` import.
4. In `src-tauri/src/settings.rs`, remove `OPEN_TABS_KEY`, `MAX_TAB_ID_LEN`, `OpenTabs`, the `get_open_tabs` and `set_open_tabs` commands, `is_valid_tab_id`, `open_tabs`, `store_open_tabs` and their tests (`open_tabs_round_trip_and_keep_unknown_keys`, `broken_tabs_are_skipped_and_the_active_one_follows`, `storing_tabs_leaves_out_invalid_ones`, and the `open_tabs` line in `missing_keys_read_as_defaults` and `values_of_the_wrong_type_read_as_defaults`).
5. In `src-tauri/src/lib.rs`, remove `settings::get_open_tabs` and `settings::set_open_tabs` from `generate_handler!`.
6. Remove the tabs from the docs: the `openTabs` row and rule in `context/spec/library-layout.md`, the Tabs line in `context/features/01-app-shell-spec.md`, and the tab sentences in `src/components/sample/` (Home's About card, `ItemScreen`) and the left panel's row tooltip (`AppSidebar.tsx`).

## 5. Remove the design loop (optional)

If you don't design in FigCraft: delete `design/`, `.mcp.json`, `.claude/skills/design/` and `.claude/skills/design-sync/`, and in `CLAUDE.md` the `design/README.md` line under Read first and the Design line under Workflow. `/feature` skips its design steps on its own when `design/shell.figcraft` is gone. Keep `WORKFLOW.md` for `/feature`; delete its FigCraft parts (Who owns what, "Component" means two things, the pages, using a component, `/design`, `/design-sync`) and the `UX` draft branch in the diagram, and in `README.md` the FigCraft picture and the `/design` lines.

If you do: install [FigCraft](https://getartcraft.com/apps/figcraft) and set `FIGCRAFT_CLI` as `design/README.md` explains (FigCraft MCP), then keep `design/shell.figcraft` in step with the shell as you change it.

## 6. Check

- `npm install`
- `npm run build` (no type errors)
- In `src-tauri/`: `cargo fmt`, `cargo clippy` (no warnings), `cargo test`
- `npm run tauri dev`: the app starts with the new name and icon.
