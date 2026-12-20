# File-format contracts

Each file in this folder is a **contract**: the exact format of a file the app reads or writes — where it lives, its keys or lines, their allowed values and defaults, and what is kept when the app rewrites it. Code follows these contracts exactly; tests use sample input that matches them.

- One file per format or location (e.g. `library-layout.md`). Add one before any feature reads or writes a new kind of file.
- A feature spec that needs a format change says so, and the contract is updated when that spec starts.
- If a feature spec and a contract disagree, stop and ask — don't guess.
- Rationale belongs in `context/project-overview.md` §5; the contract holds only the rules.
