# Load Action

1. Check $ARGUMENTS (after "load"). A trailing word `UX` (any case) asks for a UX draft in FigCraft (step 6): `/feature load 05 UX`
   - Number, name or path (`01`, `app shell`, `01-app-shell-spec`): find the matching spec in `context/features/` (or `context/fixes/` once it exists)
   - Anything else (a sentence): use as inline feature description, generate goals. This is for small changes; a new feature, and any that adds a screen, gets a spec first: suggest `/feature define <description>`
   - If empty: suggest the first "Not started" spec in `context/features/README.md` and ask to confirm

2. If Status is "In Progress", stop and ask before overwriting

3. Read the spec and the `context/spec/` files it references. If they conflict with each other or with `context/project-overview.md`, stop and ask

4. Update current-feature.md (keep the HTML comments):
   - Under `# Current Feature`: `**NN · Name** — one-paragraph goal. Full spec: \`context/features/...\``
   - Write goals as checkable bullet points under ## Goals
   - Write notes under ## Notes: screenshots, spec files, constraints, approved libraries
   - Set Status to "Not Started"

5. In `context/features/README.md`, set the spec's Last step to `` `load` ``
6. UX draft in FigCraft, only when `design/shell.figcraft` exists:
   - `UX` after the spec (or the user asked for a draft): draft it.
   - No `UX`, and the spec adds or changes a screen or other UI: ask with AskUserQuestion (a selection menu in the terminal), header "UX draft", question "Draft the UX for NN · Name in FigCraft before building?", options "No, straight to code" (cheaper, builds from the spec) and "Yes, draft the UX" (a page in design/shell.figcraft to review first; costs more tokens). Draft it only on yes.
   - No `UX`, and no UI change (Rust only, file formats), or an inline description: skip this step without asking.
   The draft:
   - Read `design/README.md`. Through the FigCraft MCP, draft each new or changed screen on a page of its own named after the feature (`NN · Name`), as an instance of `ScreenTemplate` (Components page: the whole 1280×800 window with `TopBar`, `LeftPanel`, the main area and `RightPanel`). Don't rebuild the window: fill only its `content` slot (`instance.slotInsert` for components, or create layers with the slot frame as parent; a `TabStrip` goes inside the slot when the screen has tabs), and set `showRightPanel` to false when the screen has no right panel. Use instances of the existing components, colours bound to Theme variables, auto layout, layers named as the code will name them. A screen that changes the window itself (TopBar, LeftPanel, RightPanel) is the exception: detach the instance (`component.detach`) and change only that part
   - No new components in the draft unless the spec or the user asks for a custom one; mark each one in the frame's name (`ProjectCard (new)`)
   - Keep it cheap: build with `batch` where possible, ask for `fields` or `outline` in results, and check the finished frame with one `screenshot` (not every step). Save, and add a Notes line to current-feature.md: `Design draft: page "NN · Name" in design/shell.figcraft`
   - Stop for the user to review or change the layout in FigCraft; `start` builds to the approved draft
7. Confirm the spec is loaded and show the feature summary, the UX draft if one was made, and any open questions. Don't write code or create a branch
