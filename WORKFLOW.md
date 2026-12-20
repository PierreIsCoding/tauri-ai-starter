# Workflow

How you build an app with this template: the skills you run in Claude Code, how a feature goes from description to merged code, and how the FigCraft design (`design/shell.figcraft`) and the code stay in step. The exact name-to-file mapping is in [design/README.md](design/README.md).

Not designing in FigCraft? Then only `/feature` applies: skip the FigCraft parts, and `/feature` skips its design steps on its own (see [SETUP.md](SETUP.md)).

## Who owns what

The design and the code each own part of the app. A change goes from the owner to the other side, never back.

| | Owned by | Source of truth | Examples |
| --- | --- | --- | --- |
| **Components** (building blocks) | the code | `src/components/ui/` (shadcn/ui) and the app's components built on them | `Button`, `Input`, `Tab`, `ItemRow`, `IconButton` |
| **Layout** (layout pieces) | the design | `design/shell.figcraft` | the Shell windows, `TopBar`, `LeftPanel`, the other panels, `MainArea`, the screens, the settings cards |
| **Theme colours and radius** | the design | the Theme variables in FigCraft | `primary`, `border`, `radius` |
| **Behaviour and data** | the spec | `context/features/` and `context/spec/` | what a click does, where data comes from, file formats |

A custom component is built only when you ask for it.

## "Component" means two things

In FigCraft, *component* is just the tool's word for anything reusable: a main copy that its instances follow. In this project, a FigCraft component is one of two kinds, and only the first is a component in the code's sense:

| Kind | What it is | Examples | Owned by | Edit it in FigCraft? |
| --- | --- | --- | --- | --- |
| **Building block** | A shadcn/ui component, or one of the app's small components built on them | `Button`, `Checkbox`, `Input`, `ViewRow`, `ItemRow`, `Tab` | the code | No: `/design` reports the edit and sets the copy back |
| **Layout piece** | A part of the window or a screen, made from building blocks | `LeftPanel`, `TopBar`, `RightPanel`, `MainArea`, `HomeScreen`, `LibrariesCard` | the design | Yes: `/design` carries the change into the code |

A layout piece is a FigCraft component only so that every screen can reuse it: change `LeftPanel` once and all the Shell screens follow. Adding, removing or moving the building blocks inside it (a row in the sidebar, a card on a screen) is a layout change. Changing how a building block itself looks is a component change. [design/README.md](design/README.md) lists both kinds: the "owned by the code" table and the "owned by the design" table.

**A new layout piece** (a panel or section like `LeftPanel`): build it in FigCraft from instances of the building blocks, name it the way the code should (`PascalCase`, e.g. `StatusBar`), and describe it with `/feature define`. It has no React file yet, so `/design` doesn't build it on its own; the feature does, and `/design-sync` adds its row to the mapping.

## The pages in the design file

Each page has one job. Where you put a screen tells Claude what it is.

| Page | What it holds | What `/design` does with it |
| --- | --- | --- |
| **Components** | The main copy of every FigCraft component, with its states as variants (`checked=true`, `active=false`): the building blocks, which mirror the code, and the layout pieces. | Building blocks: reports an edit and sets the copy back. Layout pieces: carries the change into the code. |
| **Shell** | The app **as it is built**: each frame is a screen that exists in the code today. | Carries every layout change into the code straight away. |
| **`NN · Name`** (e.g. `04 · Tasks`) | A **draft** of a screen for feature `NN`, not built yet. | Leaves it alone until `/feature start` builds it. |
| Any other page | Sketches and ideas that aren't a feature yet. | Builds nothing; asks whether you mean it as a feature (then `/feature define`). |

**Why a new screen doesn't go on Shell:** `/design` treats everything on Shell as finished and copies it into the app. A screen you're still working on would be built half-done. Draft it on its own page; once the feature is built, `/design-sync` moves it onto Shell.

## Using a component in a design

Building blocks and layout pieces both come from the **Components** page of the same file. Don't copy them: place an *instance*, which stays linked to the main copy.

1. Open the Assets panel: **View › Panels › Assets** (**Alt+2**).
2. Drag the component (e.g. **Checkbox**) onto your page.
3. Pick its state in the right panel (e.g. `checked`: `false` or `true`).

Copying an instance from another screen and pasting it works too. Don't duplicate the main copy on the Components page: that makes a second main.

Every shadcn/ui component in `src/components/ui/` has a copy except `ScrollArea` (draw the scrolled content clipped by its frame), plus the app's own (`ViewRow`, `Tab`, `ScreenHeader`, …). For a component that isn't in the code yet, add it to the code first (`npx shadcn@latest add`) and let `/design-sync` add its copy.

## The three skills

![The three skills: /feature, /design and /design-sync between you, the spec, the code and FigCraft](docs/images/skills.png)

| Skill | Direction | What it does |
| --- | --- | --- |
| `/feature` | description → spec → design draft → code | `define` writes a new, auto-numbered spec; `load <number> UX` drafts a screen in FigCraft for review (opt-in; without `UX` it asks when the feature changes the UI); then it builds, tests, reviews and merges. |
| `/design` | design → code | Carries **layout and theme** changes from FigCraft into the code. Component edits are not carried: they're reported and the FigCraft copy is set back. |
| `/design-sync` | code → design | After a build, updates the FigCraft file to match the code: the new screen on the Shell page, component copies, theme values, renders, the mapping. Optional. |

### What to type

`<number>` is your feature's number, for example `05` (its name or file name, `tasks` or `05-tasks-spec`, works too). Square brackets mark what can be left out.

#### 🧩 `/feature`: from an idea to merged code

| Command | Argument | What it does | Example |
| --- | --- | --- | --- |
| **`/feature define <description>`** | what the feature should do, in your words (required) | Writes the next numbered spec in `context/features/` and adds its row to the index | `/feature define a tasks screen with a checklist per item` |
| **`/feature load [<number>] [UX]`** | `<number>`: the spec to load; empty suggests the first one not started; a sentence instead of a number loads a small change without a spec. `UX`: also draft its screen in FigCraft. Without `UX`, a feature that changes the UI gets a selection menu: draft the UX, or straight to code | Writes the goals into `context/current-feature.md`; no code, no branch | `/feature load 05`, `/feature load 05 UX` |
| **`/feature start`** | none | Creates the branch and builds the loaded feature (to the draft, if there is one) | `/feature start` |
| **`/feature test`** | none | Writes and runs unit tests for the feature's logic | `/feature test` |
| **`/feature review [light]`** | `light`: check the goals and run the checks only, without reading the whole diff (for small features) | Checks the goals, code quality and the build | `/feature review`, `/feature review light` |
| **`/feature explain`** | none | Explains what changed and why | `/feature explain` |
| **`/feature complete`** | none | Runs the checks, commits, merges into `main` and resets `current-feature.md` | `/feature complete` |

#### 🎨 `/design`: FigCraft → code

| Command | Argument | What it does | Example |
| --- | --- | --- | --- |
| **`/design [what changed]`** | optional hint where to look; the whole file is still checked | Carries layout and theme changes from FigCraft into the code | `/design`, `/design made the left panel wider` |

#### 🔄 `/design-sync`: code → FigCraft

| Command | Argument | What it does | Example |
| --- | --- | --- | --- |
| **`/design-sync [<number>]`** | optional feature number or name to take from the code; empty takes everything changed in the code since the FigCraft file was last committed | Updates the FigCraft file to match the code | `/design-sync`, `/design-sync 05` |

## Building a feature with a new screen

Define the feature first, then load it, with a UX draft when you want one, then code, then, if you want, an update of the FigCraft file to match the new code (`/design-sync`). The draft and that update cost the most tokens, so both are opt-in. `/feature load 05 UX` (with your feature's number) drafts straight away; plain `/feature load 05` asks in a selection menu when the feature changes the UI.

<img src="docs/images/feature-flow.png" width="500" alt="Building a feature: /feature define, load (with an optional UX draft), start, test, review, complete, then an optional /design-sync" />

Blue: `/feature` steps · Purple: FigCraft steps (the `UX` draft, `/design-sync`) · Grey: your steps. `05` stands for your feature's number.

## Trying out a screen idea

An experiment can be drafted in FigCraft or in the real app. For the same screen, a FigCraft draft costs Claude more tokens: code is compact (the components already exist, a screen is one file), while FigCraft is built layer by layer through the MCP, and Claude reads every result back.

| | FigCraft draft | Draft in the real app (a branch) |
| --- | --- | --- |
| Tokens for Claude to build it | More | Less |
| Changing it yourself | Free: drag, resize, recolour by hand | Edit the code, or ask Claude again (more tokens) |
| What you see | A picture: no clicks, scrolling or real data | The real thing: it works, light and dark |
| Throwing it away | Delete the page | Delete the branch |

Rule of thumb:

- **Draft in the real app** when you'll steer by describing changes to Claude, or want to feel how the screen behaves. It's cheaper and shows the truth.
- **Draft in FigCraft** when you want to adjust the look yourself (spacing, sizes, arrangement): your edits by hand cost nothing.
- **Sketch it yourself in FigCraft, then let Claude build it.** The cheapest mix: you place the existing components on a page of your own; Claude only reads it and writes the code.

**Measuring the difference yourself.** The table says "more" and "less" because the real numbers depend on the screen. To get yours, compare one small screen both ways:

1. **`/context`** shows how full the conversation is, in tokens. Note the number.
2. Ask Claude to draft a small screen in FigCraft on a test page (for example a header, a card and a few inputs).
3. **`/context`** again: the difference is roughly what the draft cost.
4. Optionally, ask for the same screen in code on a throwaway branch, and measure it the same way.
5. Delete the test page and the branch.

It's a rough measure: `/context` shows how much the conversation grew, not the exact bill, and one small screen is a single sample. The measurement costs about as much as the drafts themselves.

How to start each one:

**In FigCraft.** Describe the screen in plain words and ask for a draft on a page of its own (for example `Playground`). Claude starts from a `ScreenTemplate` instance (the whole window, ready-made) and fills only its content area from the existing components and Theme variables, then saves and touches no code. Don't like it? Delete the page.

**In the real app.** Describe the screen in plain words and ask Claude to build it as an experiment on a branch of its own (for example `experiment/dashboard`). Try it in `npm run tauri dev`. Don't like it? Claude switches back to `main` and deletes the branch. Like it? Make it a feature, below.

**From an experiment to a feature.**

1. **`/feature define <description>`** writes the spec; mention the experiment (the FigCraft page or the branch).
2. **`/feature load 05`** loads it; tell Claude to use the page `Playground` as the draft, if there is one.
3. **`/feature start`** builds it (to that page), then test, review and complete as usual.

## Changing the layout or theme in FigCraft

For changes that start in the design: moving things, spacing, panel sizes, colours.

![A design change: /design compares the FigCraft file with the code and carries layout and theme changes](docs/images/design-flow.png)

## Changing a component

Components are changed in the code, never in FigCraft.

![Changing a component: change it in the code, check it in the app, then /design-sync updates its FigCraft copy](docs/images/component-flow.png)

## Good to know

- **Names are the contract.** A FigCraft component, variant or variable has the same name as its counterpart in the code. Rename both or neither.
- **Renders** (`design/renders/*.png`) let you see the design without FigCraft, and git history shows visual changes. `/design-sync` renders them again; after your own edits, use the commands in [design/README.md](design/README.md#renders).
- **Commit the design, the renders and the code together**, so each commit shows a design and a code that match.
- **Nothing is committed automatically.** Every skill asks first.
- **The diagrams are images.** GitHub's own Mermaid cuts off text, so each diagram is a Mermaid file in `docs/diagrams/` drawn to `docs/images/<name>.png`. After editing a `.mmd` file, run `node docs/diagrams/render.mjs` (it uses Microsoft Edge and needs a network connection) and commit the file and its image together. Write a command as `<code>/feature start</code>` and it is drawn as a dark chip.
- **Token cost.** `define`, plain `load`, `review light` and `/design` (which reads a compact diff from `.claude/skills/design/design-diff.mjs`) are cheap. A design draft and `/design-sync` build in FigCraft through the MCP and cost the most: use them when the layout matters, and run `/design-sync` after a few features instead of after each one.
