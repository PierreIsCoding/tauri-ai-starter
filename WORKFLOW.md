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

```mermaid
flowchart LR
    F["FigCraft<br/>design/shell.figcraft"]
    C["Code<br/>src/"]
    S["Spec<br/>context/features/"]
    Y["You<br/>describe a feature"]

    Y -- "<b>/feature define</b>&nbsp;&nbsp;&nbsp;<br/>writes the spec" --> S

    F -- "<b>/design</b>&nbsp;&nbsp;&nbsp;<br/>layout + theme" --> C
    C -- "<b>/design-sync</b>&nbsp;&nbsp;&nbsp;<br/>screens, components,<br/>theme, renders" --> F
    S -- "<b>/feature start</b>&nbsp;&nbsp;&nbsp;<br/>builds" --> C
    S -. "<b>/feature load 05 UX</b>&nbsp;&nbsp;&nbsp;<br/>drafts a screen<br/>(opt-in)" .-> F
```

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

```mermaid
flowchart TD
    A["You describe<br/>the feature"] --> DF["<b>/feature define</b>&nbsp;&nbsp;&nbsp;<br/>writes the spec<br/>05-name-spec.md<br/>in context/features/,<br/>adds its index row"]
    DF --> RS["You read the spec,<br/>answer open questions,<br/>approve libraries"]
    RS -- "otherwise" --> LN["<b>/feature load 05</b>&nbsp;&nbsp;&nbsp;<br/>loads the spec"]
    RS -- "you want<br/>a UX draft" --> LU["<b>/feature load 05 UX</b>&nbsp;&nbsp;&nbsp;<br/>loads the spec"]
    LN --> Q{"Does the<br/>feature change<br/>the UI? Claude<br/>asks: draft<br/>the UX?"}
    Q -- "no UI change,<br/>or you answer No" --> E
    Q -- "you answer Yes" --> D
    LU --> D["Claude drafts the<br/>screen in FigCraft<br/>page '05 · Name',<br/>existing components"]
    D --> R["You review and<br/>change the layout<br/>in FigCraft, then save"]
    R --> E["<b>/feature start</b>&nbsp;&nbsp;&nbsp;<br/>branch, builds<br/>(to the draft,<br/>if there is one)"]
    E --> T1["<b>/feature test</b>&nbsp;&nbsp;&nbsp;<br/>unit tests"]
    T1 --> T2["<b>/feature review</b>&nbsp;&nbsp;&nbsp;<br/>goals, build, checks"]
    T2 --> K["<b>/feature complete</b>&nbsp;&nbsp;&nbsp;<br/>commit, merge to main"]
    K --> Y{"Update the<br/>FigCraft file<br/>to match the<br/>new code?"}
    Y -- "no" --> Z["Done. The FigCraft<br/>file doesn't show<br/>this feature yet"]
    Y -- "yes" --> X["<b>/design-sync</b>&nbsp;&nbsp;&nbsp;<br/>copies the code into<br/>the FigCraft file:<br/>screen on the Shell page,<br/>draft page removed,<br/>components, renders,<br/>mapping"]
    X --> Done["Done. The FigCraft<br/>file matches the code"]
    classDef you fill:#F1F5F9,stroke:#64748B,color:#0F172A
    classDef feature fill:#DBEAFE,stroke:#2563EB,color:#1E3A8A
    classDef figcraft fill:#F3E8FF,stroke:#9333EA,color:#581C87
    class A,RS,R,Y you
    class DF,LU,LN,Q,E,T1,T2,K feature
    class D,X figcraft
```

Blue: `/feature` steps · Purple: FigCraft steps (the `UX` draft, `/design-sync`) · Grey: your steps. `05` stands for your feature's number.

## Changing the layout or theme in FigCraft

For changes that start in the design: moving things, spacing, panel sizes, colours.

```mermaid
flowchart TD
    A["You change the design<br/>in FigCraft and save"] --> B["<b>/design</b>&nbsp;&nbsp;&nbsp;<br/>compares the file<br/>with the code"]
    B --> C{"What changed?"}
    C -- "layout" --> L["The layout file changes<br/>AppShell.tsx, TopBar.tsx,<br/>a screen..."]
    C -- "Theme variable" --> V["src/index.css<br/>converted to oklch"]
    C -- "a component<br/>(Button, Tab, ...)" --> N["Not carried into the app<br/>reported, FigCraft copy<br/>set back"]
    C -- "new screen<br/>or component" --> P["Not built.<br/>Claude suggests<br/><b>/feature define</b>&nbsp;&nbsp;&nbsp;<br/>then the feature route"]
    C -- "a page 'NN · Name'" --> W["Left alone: a draft<br/>waiting for<br/><b>/feature start</b>&nbsp;&nbsp;&nbsp;"]
    C -- "nothing, or unsaved" --> U["Stops: save in FigCraft<br/>and run again"]
    L --> Bld["npm run build"]
    V --> Bld
    Bld --> Chk["You check in<br/>npm run tauri dev,<br/>Light and Dark"]
```

## Changing a component

Components are changed in the code, never in FigCraft.

```mermaid
flowchart LR
    A["Change the component<br/>in code, or<br/>npx shadcn@latest add"] --> B["Check in the app"]
    B --> C["<b>/design-sync</b>&nbsp;&nbsp;&nbsp;<br/>updates its copy<br/>in FigCraft"]
```

## Good to know

- **Names are the contract.** A FigCraft component, variant or variable has the same name as its counterpart in the code. Rename both or neither.
- **Renders** (`design/renders/*.png`) let you see the design without FigCraft, and git history shows visual changes. `/design-sync` renders them again; after your own edits, use the commands in [design/README.md](design/README.md#renders).
- **Commit the design, the renders and the code together**, so each commit shows a design and a code that match.
- **Nothing is committed automatically.** Every skill asks first.
- **Token cost.** `define`, plain `load`, `review light` and `/design` (which reads a compact diff from `.claude/skills/design/design-diff.mjs`) are cheap. A design draft and `/design-sync` build in FigCraft through the MCP and cost the most: use them when the layout matters, and run `/design-sync` after a few features instead of after each one.
