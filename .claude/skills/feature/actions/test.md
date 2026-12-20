# Test Action

1. Read current-feature.md and the spec to understand what was implemented
2. Identify Rust functions with pure logic added/modified for this feature (parsers, path handling, ID generation, file format writers) — `git diff main --name-status` plus `git status --short`
3. Check if tests already exist for these functions (`#[cfg(test)]` modules)
4. For functions without tests that have testable logic, write unit tests:
   - In a `#[cfg(test)]` module in the same file
   - Test happy path and error cases (malformed input, missing fields, odd paths)
   - For markdown read/write: round-trip tests — unknown lines and fields are kept, only the edited part changes
   - Use sample input that follows `context/spec/` exactly
   - Use temp dirs only; never touch real user folders
   - Do not write tests just to write them. Use your best judgement
5. Frontend: no test runner yet — don't add one; mention logic that would benefit from tests
6. Run `cargo test` in src-tauri/ and verify all tests pass
7. In `context/features/README.md`, set the spec's Last step to `` `test` ``
8. Report which functions are now tested, which were skipped and why
