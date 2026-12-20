# Library layout (contract)

Where the app keeps its own files. Rationale: `context/project-overview.md` §5.1.

## Library folder

```text
<library folder>\
└── settings.md     ← user settings (frontmatter)
```

- The user picks the library folder in Settings (or with **Choose folder** when none is chosen yet). The app creates `settings.md` there if it is missing — nothing else, and never inside other folders.
- Creating `settings.md` never overwrites: if the file appears in the meantime, it is left alone. A new file holds an empty frontmatter block: `---` and `---`, each on its own line.
- The library folder holds only what travels with the user's data. Settings that differ per machine go in `config.json`.

## settings.md

```markdown
---
author: Jan de Vries
---
```

- Frontmatter between a first line `---` and the next `---`. Text after the frontmatter is the user's and is never touched.
- Read and written line by line by `src-tauri/src/frontmatter.rs` — no YAML library.
- **Kept on rewrite:** every line the edit doesn't touch, byte for byte: unknown keys, comments, blank lines, odd lines, the text after the frontmatter, the line endings (LF or CRLF) and a UTF-8 byte order mark.
- A missing or unreadable `settings.md` gives the defaults; loading never fails on it.

### author

```yaml
author: Jan de Vries
```

- The user's name, from Settings › **Your name**. An example setting: copy its pattern for the project's own settings.
- Read: the value of the first `author:` line, trimmed, quotes removed. Missing = empty.
- Written: trimmed, on one line (a line break is refused), quoted only when YAML could misread it. Changing it changes only that line; a missing key is added before the closing `---`, and a file without frontmatter gets a new block at the top.

## Machine-local config

`config.json` in Tauri's app config folder (`app_config_dir()`), holding only what differs per machine: one JSON object. Missing or unreadable = all defaults when reading; an unreadable file (not valid JSON, or not an object) is never overwritten: a change fails with an error instead.

| Key | Value | Default |
| --- | --- | --- |
| `libraryFolder` | absolute path with forward slashes (`D:/Library`, `//server/share/Library`), no trailing slash except a drive root (`D:/`) | `""` (none chosen) |
| `panelWidths` | `{ "left": <px>, "right": <px> }`, whole pixels: left 180–480, right 260–640 | left 224, right 320 |
| `openTabs` | `{ "items": ["<item id>", …], "active": <index> }`, the open tabs in order and the active one | no tabs |
| `rightPanelOpen` | `true` / `false`, whether the right panel is open on a wide window | `true` |
| `theme` | `"light"` / `"dark"` | `"light"` |

- A value that is missing, of the wrong type or out of range reads as its default (`theme`: anything but `"dark"` reads as `"light"`).
- `panelWidths`: each width counts on its own. A width is stored rounded and clamped to its limits; other keys inside `panelWidths` stay, and a `panelWidths` that isn't an object is replaced.
- `openTabs`: an item ID is a string that isn't empty or only spaces, at most 200 characters, without control characters (line breaks, tabs). Other items are skipped when reading and left out when writing. `active` counts in the list as saved; missing or out of range = the first tab. An empty or missing list means no tabs. An item ID the app doesn't know (e.g. sample data that changed) is dropped by the frontend.
- Writing changes only the key being set, and only when its value changed; **unknown keys are kept** on save (keys may come out in another order). Writes are serialised by a lock, so two quick changes can't lose each other.
- Everything else goes in `settings.md`, so it travels with the library.
