# Coding Standards

Stack: Tauri 2 (Rust) · React 19 + TypeScript · Vite · Tailwind CSS v4 + shadcn/ui · plain Markdown files. Package manager: npm. Principles and file formats: `context/project-overview.md`.

## Project rules (never break these)

- The **Non-negotiables in `CLAUDE.md`** apply to every line of code, along with the project's own rules listed there.
- **Paths, IDs and file formats** follow the contracts in `context/spec/` exactly.

## TypeScript

- Strict mode enabled
- No `any` types — use proper typing or `unknown`
- Define interfaces for all props, command results and data models
- Use type inference where obvious, explicit types where helpful

## React

- Functional components only (no class components)
- Use hooks for state and side effects
- Keep components focused — one job per component
- Extract reusable logic into custom hooks
- This is a single-page app inside Tauri: no Next.js, no server components, no `'use client'`

## Tauri 2

- **Tauri 2 only.** Tauri 1 examples (`@tauri-apps/api/tauri`, `allowlist` in config) don't work — check the [v2 docs](https://v2.tauri.app/).
- File system, file opening, watching and AI calls happen in **Rust commands**, not in the frontend.
- Commands: `#[tauri::command]` in `src-tauri/src/<feature>.rs`, registered in `generate_handler!` in `src-tauri/src/lib.rs`.
- Commands that touch disk or network are `async` so the UI never freezes.
- Commands return `Result<T, String>` (or a serialisable error type) — no `unwrap()`/`expect()` inside commands.
- The frontend never calls `invoke()` directly from components: use typed wrappers in `src/lib/commands/<feature>.ts`.
- Permissions live in `src-tauri/capabilities/default.json`; grant only what a feature needs.

## Rust

- Run `cargo fmt` and `cargo clippy` before committing; no warnings
- Pure logic (markdown parsing, path normalising, ID generation) lives in plain functions, separate from the command layer, so it can be unit-tested
- Unit tests in a `#[cfg(test)]` module in the same file; run with `cargo test` in `src-tauri/`

## Tailwind CSS v4

**CRITICAL**: Tailwind v4 uses CSS-based configuration.

- **DO NOT** create `tailwind.config.ts` or `tailwind.config.js` (those are for v3)
- Theme configuration lives in `src/index.css` (`@theme` and the CSS variables shadcn/ui set up)
- Use CSS custom properties for colours, spacing, etc.

## Styling

- Tailwind CSS for all styling; no inline styles
- Use shadcn/ui components where applicable (`npx shadcn@latest add <component>`); generated files go to `src/components/ui/`
- Icons: `lucide-react`
- **Light theme by default, with a dark mode toggle.** Always use the theme variables (`bg-background`, `text-muted-foreground`, …), never fixed colours, so both themes work
- Toasts via Sonner (`toast()` with the `Toaster` from `@/components/ui/sonner`)
- UI follows the screenshots in `context/screenshots/`

## File Organization

- Components: `src/components/[feature]/ComponentName.tsx`
- shadcn/ui components: `src/components/ui/` (generated; edit only when needed)
- Hooks: `src/hooks/useSomething.ts`
- Command wrappers: `src/lib/commands/[feature].ts`
- Lib/Utils: `src/lib/[utility].ts`
- Types: `src/types/[feature].ts`
- Rust: `src-tauri/src/[feature].rs` (or `src-tauri/src/[feature]/mod.rs` when it grows)
- Imports use the `@/` alias for `src/`

## Naming

- Components: PascalCase (`SettingsScreen.tsx`)
- Files: match component name or kebab-case
- Functions: camelCase (TypeScript), snake_case (Rust)
- Constants: SCREAMING_SNAKE_CASE
- Types/Interfaces: PascalCase (no prefix)

## Validation

- Rust is the trust boundary: validate every command argument there (paths, IDs, names) before touching disk
- Parse markdown defensively: an unknown or broken line must never cause text loss — keep it and flag it

## Error Handling

- Rust commands return `Err` with a short, user-readable message
- Command wrappers catch rejections and return `{ success, data, error }`
- Show user-facing errors via a toast; destructive actions offer Undo

## Testing

- Rust unit tests for parsers, path handling, ID generation and other pure logic
- No frontend test runner yet — ask before adding one

## Dependencies

- Use the existing stack only; ask before adding a library (npm or Cargo)

## Code Quality

- No commented-out code unless specified
- No unused imports or variables
- Keep functions under 50 lines when possible
