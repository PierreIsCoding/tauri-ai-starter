# Tauri AI Starter

A GitHub template for building desktop apps with Claude Code. Click **[Use this template](https://github.com/PierreIsCoding/tauri-ai-starter/generate)** to create your own repo from it, then follow **[SETUP.md](SETUP.md)**. How a feature goes from idea to merged code: **[WORKFLOW.md](WORKFLOW.md)**. How the FigCraft design maps to the code: **[design/README.md](design/README.md)**.

## The problem

Asking an AI agent to "build me a desktop app" gets you something quickly, and then it starts to slip:

- **Every session starts from zero.** The agent doesn't remember what the app is for, which decisions were made, or why. It guesses, and its guesses differ from one day to the next.
- **The groundwork eats the first weeks.** Window layout, resizable panels, settings, light and dark mode, a component library, Rust ↔ frontend commands: you rebuild it all before writing the first real feature, and agents often reach for Tauri 1 examples that no longer work.
- **Big requests produce big, unreviewable changes.** Without a spec and a checklist there is no "done", so features grow, drift and break things nobody asked to touch.
- **User files get mangled.** A careless rewrite reformats a Markdown or settings file the user edits by hand.
- **The design and the code drift apart.** Mockups stop matching the app after the first build, and nobody knows which one is right.

## The solution

This template gives the agent a working app, written rules and a fixed routine, so each feature is small, specified, checked and merged before the next one starts.

- **A running app to build on.** A finished shell (top bar, resizable side panels, tabs, Settings, light/dark), a Components screen with every shadcn/ui component on the theme, and Rust commands for settings and a library folder. Replace the placeholder content instead of starting from an empty window.
- **Context the agent reads every time.** `CLAUDE.md` holds the rules: Markdown is the source of truth, a rewrite changes only what it touches, the UI never waits on the network or AI, Tauri 2 only, no new library without asking. `context/` holds the product overview, the coding standards and the file-format contracts.
- **One feature at a time, spec first.** `/feature define` turns a sentence into a numbered spec you review. `/feature start` builds it on a branch, `/feature test` and `/feature review` check it (build, `cargo fmt`, `clippy`, tests) and `/feature complete` merges it. You stay in charge at every step.
- **A design that stays true (optional).** A [FigCraft](https://getartcraft.com/apps/figcraft) file mirrors the app. Change a layout or a colour there and `/design` carries it into the code; after a build, `/design-sync` updates the design. The components stay owned by the code, so the two never disagree about what a button looks like.
- **Cheap by default.** The expensive steps (drafting a screen in FigCraft, updating the FigCraft file to match the code) only run when you ask, so everyday features cost few tokens.

## Why use it

- **You start on your first real feature on day one**, not on panels and settings.
- **The agent behaves the same in every session**, because the rules and decisions are written down where it reads them.
- **Every change is reviewable**: a spec before the code, a branch, checks, then a merge.
- **Your users' files stay theirs**: plain Markdown, formatting preserved, nothing locked in a database.
- **What you design is what gets built**, and the design file still matches the app after the build.

**Built with:** Tauri 2 (Rust) · React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui · plain Markdown files instead of a database

## The design and the app

The FigCraft file mirrors the app: the same windows, built from copies of the same components, on the same theme variables.

| The app | Its FigCraft design |
| --- | --- |
| ![The item screen in the app](docs/images/app.png) | ![The same screen in FigCraft](docs/images/figcraft.png) |

The Components screen shows every shadcn/ui component on the app's theme; FigCraft has a matching page.

![The Components screen](docs/images/components.png)

## Quick start

You need Windows, [Node.js](https://nodejs.org), the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/) (Rust and the WebView2 runtime) and [Claude Code](https://claude.com/claude-code). [FigCraft](https://getartcraft.com/apps/figcraft) only if you design in it (then set it up as [design/README.md](design/README.md#figcraft-mcp) explains).

1. Click **[Use this template](https://github.com/PierreIsCoding/tauri-ai-starter/generate)** on GitHub: it creates a new repo of your own from this one (or `gh repo create my-app --template PierreIsCoding/tauri-ai-starter --private --clone`). Then clone it.
2. `npm install`, then `npm run tauri dev` to run the app.
3. Follow **[SETUP.md](SETUP.md)**: step 0 is "Create the repo" (step 1 above), and the steps after it walk you through the rest: rename the app, describe your project, write the first feature spec.
4. Build features as **[WORKFLOW.md](WORKFLOW.md)** shows.

## How you work

Every feature goes the same way: describe it, read the spec Claude writes, build it, check it, merge it. The full guide, with who owns what between the design and the code, is in **[WORKFLOW.md](WORKFLOW.md)**.

<!-- Copied from WORKFLOW.md ("Building a feature with a new screen" and "What to type"): change both together. -->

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

<!-- End of the copy from WORKFLOW.md. -->

## Commands

- `npm install`: install the frontend packages
- `npm run tauri dev`: run the app
- `npm run build`: type-check and build the frontend
- `cargo test`, `cargo fmt`, `cargo clippy`: run inside `src-tauri/`

## Where things are

| Path | What |
| --- | --- |
| `CLAUDE.md` | The rules Claude follows in this repo |
| `context/` | Project overview, coding standards, feature specs (`features/`), file-format contracts (`spec/`) |
| `src/` | The React frontend; `src/components/ui/` holds the shadcn/ui components |
| `src-tauri/` | The Rust backend: settings, the library folder and frontmatter that keeps its formatting |
| `design/` | The FigCraft file, its renders and the design ↔ code mapping ([design/README.md](design/README.md)) |
| `.claude/skills/` | The `/feature`, `/design` and `/design-sync` skills |
| [SETUP.md](SETUP.md) | Checklist for starting a new project from this template |
| [WORKFLOW.md](WORKFLOW.md) | How features, the design and the code move, with diagrams |
