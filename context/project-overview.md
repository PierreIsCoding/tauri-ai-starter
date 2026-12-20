# <App name> — Project Overview

<!-- Date · @you -->

<!-- **One-line promise.** Two or three sentences: what the app is and who it is for. -->

|  |  |
| --- | --- |
| **Status** | <!-- e.g. Phase 0 — template set up --> |
| **Platform** | <!-- e.g. Windows desktop --> |
| **Stack** | Tauri 2 (Rust) · React + TypeScript · Vite · Tailwind CSS + shadcn/ui · plain Markdown files |
| **Model** | <!-- Open source? Paid? Bring-your-own-key AI? --> |
| **Source notes** | <!-- Links to brainstorm notes, prototypes --> |

## 📑 Index

1. [💡 The idea](#-1-the-idea)
2. [🧭 Principles (non-negotiables)](#-2-principles-non-negotiables)
3. [🧱 Concepts & vocabulary](#-3-concepts--vocabulary)
4. [🏗️ Architecture](#️-4-architecture)
5. [📄 File formats](#-5-file-formats)
   - [5.1 Library layout](#51-library-layout)
6. [🧩 Features](#-6-features)
7. [🔑 AI](#-7-ai)
8. [💶 Business model](#-8-business-model)
9. [🔍 Review: issues & recommendations](#-9-review-issues--recommendations)
10. [🗺️ Proposed MVP & roadmap](#️-10-proposed-mvp--roadmap)
11. [❓ Open questions](#-11-open-questions)
12. [🧪 Ideas backlog](#-12-ideas-backlog)
13. [📜 Decision log](#-13-decision-log)
14. [🚀 Ready for Claude Code](#-14-ready-for-claude-code)
15. [🔗 References](#-15-references)
16. [UI](#ui) — [Screenshots](#screenshots) · [Theme](#theme) · [Responsive](#responsive) · [Micro-interactions](#micro-interactions)

## 💡 1. The idea

### Problem

<!-- What problem does the app solve? Who has it, and how do they cope today? -->

### Solution

<!-- How does the app solve it? Three or four bullets with the main ideas. -->

### Core value

<!-- One sentence: why someone would pick this over what they use now. -->

### Key use case

<!-- One concrete story from start to finish. A small diagram helps. -->

## 🧭 2. Principles (non-negotiables)

<!-- The rules no feature may break, with what each means in practice. They become the Non-negotiables in CLAUDE.md.

| # | Principle | Consequence |
| --- | --- | --- |
| 1 | ⚡ **Speed is the product** | The UI never waits on the network or AI. |
-->

## 🧱 3. Concepts & vocabulary

<!-- The words the app uses, one meaning each. Specs and code use exactly these names.

| Term | Icon | Meaning |
| --- | --- | --- |
-->

## 🏗️ 4. Architecture

<!-- UI ↔ Rust core ↔ plain files: what lives where. A diagram plus a few lines on why this stack. -->

## 📄 5. File formats

<!-- These are contracts: each one gets a file in `context/spec/` before any feature uses it. -->

### 5.1 Library layout

<!-- The folder the user picks and what the app keeps in it. Contract: `context/spec/library-layout.md`. Add 5.2, 5.3 … for the project's own file formats. -->

## 🧩 6. Features

<!-- What the app does, grouped (daily use, building, housekeeping …). One line per feature. -->

## 🔑 7. AI

<!-- Does the app use AI? Which providers, whose key, what it may read and write. Remove this section if not. -->

## 💶 8. Business model

<!-- Free, open source, paid tier? Who pays for what? -->

## 🔍 9. Review: issues & recommendations

<!-- Risks and weak spots found while planning, ranked by impact. -->

## 🗺️ 10. Proposed MVP & roadmap

<!-- Phase 1 is the smallest version worth using. Later phases in one line each. -->

## ❓ 11. Open questions

<!-- Questions still to decide. Mark the ones that block a file format or the first specs. -->

## 🧪 12. Ideas backlog

<!-- Ideas not planned yet. -->

## 📜 13. Decision log

<!-- Newest first: `### YYYY-MM-DD — Topic`, then what was decided and why. -->

## 🚀 14. Ready for Claude Code

<!-- Checklist before building:
- [ ] `CLAUDE.md` — principles, stack, commands, workflow
- [ ] Format contracts in `context/spec/`
- [ ] Phase 1 feature specs in `context/features/` (index: `context/features/README.md`)
-->

## 🔗 15. References

<!-- Docs, prototypes and anything else worth a link.

| Topic | Links |
| --- | --- |
| 🦀 Tauri 2 | [v2.tauri.app](https://v2.tauri.app/) |
| ⚛️ React | [react.dev](https://react.dev/) · [Vite](https://vite.dev/) |
| 🎨 shadcn/ui | [ui.shadcn.com](https://ui.shadcn.com/) |
-->

## UI

### Screenshots

<!-- List the screenshots in `context/screenshots/` as plain paths, so a feature opens only the ones it needs. -->

### Theme

<!-- Light by default, with a dark mode toggle. Colours come from the theme variables in `src/index.css`. -->

### Responsive

<!-- Desktop-first. What happens on a narrow window (e.g. the right panel becomes a sheet). -->

### Micro-interactions

<!-- e.g. smooth transitions, hover states, toasts for actions (Sonner), loading skeletons. -->
