# Define Action

Turns the user's description of a new feature into a spec in `context/features/`. Writes no code and makes no design draft (`load` does that).

1. Take the description from $ARGUMENTS (after "define"). If it's empty, ask what the feature should do and stop

2. Number it: the highest `NN` among the `NN-*-spec.md` files in `context/features/` and the rows of `context/features/README.md`, plus one, two digits (`01` → `02`, `09` → `10`). The file name is `NN-short-name-spec.md`: a short kebab-case name in plain words (`02-projects-screen-spec.md`)

3. Read what the spec must fit: `context/project-overview.md`, the `context/spec/` files the feature touches, `context/coding-standards.md`, the existing specs it builds on, and `design/README.md` when it adds or changes a screen. If the description conflicts with any of them, stop and ask

4. Write the spec in the style of the existing specs (`01-app-shell-spec.md`): short, concrete, every name and path exact

   ```markdown
   # <Feature name>

   ## Overview
   <What it does and for whom, in two or three sentences. Which spec contracts it follows. What it does not do yet: "Do not add … yet.">

   ## Requirements
   - <One bullet per thing to build: Rust modules and commands with their arguments and results, frontend files, screens and what is on them, behaviour, errors, saved data>
   - <Unit tests for the logic that needs them>

   ## UI Style
   <Only when it adds or changes a screen: layout in words, which existing components it uses. Leave the section out otherwise>

   ## References
   - <Screenshots in `context/screenshots/`, `context/spec/` files, docs links (Tauri 2 only)>

   ## Notes
   - <Constraints, decisions, things not to touch>
   - <A new library: "**Needs approval:** <package> (npm/Cargo), for <why>"; once approved: "**Approved (YYYY-MM-DD):** …">
   ```

   - Use the existing components and screens where they fit; a new custom component only when the user asked for one
   - A new file format or a change to `settings.md` / `config.json` → say which `context/spec/` file must change first, and propose that change too
   - Leave out what the user didn't ask for; list the guesses you had to make as open questions instead of writing them in as requirements

5. Add a row to the last phase table in `context/features/README.md`: `| NN | [Name](NN-short-name-spec.md) | Not started | \`define\` | <new library and its approval, or —> |`

6. Show the spec, the open questions and any library that needs approval. Stop for the user to read and adjust; suggest `/feature load <its number>` (e.g. `/feature load 05`) when it's ready. Don't commit unless asked
