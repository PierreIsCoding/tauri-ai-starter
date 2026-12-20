//! Line-based frontmatter reader/writer for markdown files such as `settings.md`.
//!
//! Handles simple `key: value` lines, `true`/`false` and inline `[a, b]` lists. Everything
//! else (comments, nested blocks like `colors:` with indented lines, odd lines) is kept verbatim, as are line
//! endings and a UTF-8 byte order mark. No YAML library: files must round-trip byte-for-byte.

pub const BOM: &str = "\u{feff}";

/// Splits off a UTF-8 byte order mark, which some Windows editors put at the start of a file.
pub fn split_bom(content: &str) -> (&str, &str) {
    match content.strip_prefix(BOM) {
        Some(rest) => (BOM, rest),
        None => ("", content),
    }
}

/// Finds the frontmatter block in lines without their line endings (and without a BOM):
/// returns (index of the first line inside, index of the closing `---`).
pub fn bounds(lines: &[&str]) -> Option<(usize, usize)> {
    if lines.first().map(|l| l.trim_end()) != Some("---") {
        return None;
    }
    let close = lines.iter().skip(1).position(|l| l.trim_end() == "---")?;
    Some((1, close + 1))
}

/// Matches a frontmatter line `key: value` (no indentation) and returns the raw value.
fn key_value<'a>(line: &'a str, key: &str) -> Option<&'a str> {
    let rest = line.strip_prefix(key)?;
    let value = rest.strip_prefix(':')?;
    Some(value.trim())
}

fn unquote(value: &str) -> &str {
    let quoted = value.len() >= 2
        && ((value.starts_with('"') && value.ends_with('"'))
            || (value.starts_with('\'') && value.ends_with('\'')));
    if quoted {
        &value[1..value.len() - 1]
    } else {
        value
    }
}

// ---------- Reading ----------

/// Lines of a file body (no BOM) without their line endings.
pub fn bare_lines(body: &str) -> Vec<&str> {
    body.split_inclusive('\n')
        .map(|l| l.trim_end_matches(['\r', '\n']))
        .collect()
}

/// A nested value in the frontmatter: `key:` followed by indented or `- ` lines (a block list
/// or map). Returns the key's line and the end (exclusive) of its item lines, in `bare`
/// (lines without endings, no BOM). Trailing blank lines belong to whatever follows.
pub fn block_range(bare: &[&str], key: &str) -> Option<(usize, usize)> {
    let (start, end) = bounds(bare)?;
    let key_line = (start..end).find(|&i| key_value(bare[i], key).is_some())?;
    let block_end = (key_line + 1..end)
        .find(|&i| {
            let line = bare[i];
            !line.trim().is_empty() && !line.starts_with([' ', '\t']) && !line.starts_with("- ")
        })
        .unwrap_or(end);
    let block_end = (key_line + 1..block_end)
        .rev()
        .find(|&i| !bare[i].trim().is_empty())
        .map_or(key_line + 1, |i| i + 1);
    Some((key_line, block_end))
}

/// Raw value of the first `key:` line in the frontmatter (trimmed, not unquoted).
fn raw_value<'a>(content: &'a str, key: &str) -> Option<&'a str> {
    let (_, content) = split_bom(content);
    let lines: Vec<&str> = content.lines().collect();
    let (start, end) = bounds(&lines)?;
    lines[start..end]
        .iter()
        .find_map(|line| key_value(line, key))
}

/// The value of a `key:` line as written (trimmed, quotes kept), for values that need their own
/// unquoting. `None` if the key or the frontmatter is missing.
pub fn get_raw(content: &str, key: &str) -> Option<String> {
    raw_value(content, key).map(str::to_string)
}

/// Reads one simple `key: value`. `None` if the key or the frontmatter is missing.
pub fn get(content: &str, key: &str) -> Option<String> {
    raw_value(content, key).map(|v| unquote(v).to_string())
}

/// Reads `key: true` / `key: false` (any letter case). `None` if missing or not a boolean.
pub fn get_bool(content: &str, key: &str) -> Option<bool> {
    let value = unquote(raw_value(content, key)?);
    if value.eq_ignore_ascii_case("true") {
        Some(true)
    } else if value.eq_ignore_ascii_case("false") {
        Some(false)
    } else {
        None
    }
}

/// Reads an inline list `key: [a, b, "c d"]`. A plain value counts as a one-item list,
/// an empty value as an empty list.
pub fn get_list(content: &str, key: &str) -> Option<Vec<String>> {
    raw_value(content, key).map(parse_list)
}

fn parse_list(value: &str) -> Vec<String> {
    let inner = value
        .strip_prefix('[')
        .and_then(|v| v.strip_suffix(']'))
        .unwrap_or(value);
    inner
        .split(',')
        .map(|item| unquote(item.trim()).to_string())
        .filter(|item| !item.is_empty())
        .collect()
}

// ---------- Writing ----------

/// Quotes a frontmatter value only when a YAML reader could misread it.
pub fn scalar(value: &str) -> String {
    let risky = value.starts_with([
        '[', ']', '{', '}', '#', '&', '*', '!', '|', '>', '\'', '"', '%', '@', '`', '-', '?', ':',
        ',',
    ]) || value.contains(": ")
        || value.contains(" #")
        || value.ends_with(':')
        || value != value.trim();
    if !risky {
        value.to_string()
    } else if !value.contains('"') {
        format!("\"{value}\"")
    } else if !value.contains('\'') {
        format!("'{value}'")
    } else {
        value.to_string()
    }
}

/// Sets `key: value`, changing only that line. Adds the key before the closing `---` if
/// missing, or a new frontmatter block at the top if there is none.
pub fn set(content: &str, key: &str, value: &str) -> Result<String, String> {
    let line = if value.is_empty() {
        format!("{key}:")
    } else {
        format!("{key}: {value}")
    };
    edit(content, key, Some(&line))
}

pub fn set_bool(content: &str, key: &str, value: bool) -> Result<String, String> {
    set(content, key, if value { "true" } else { "false" })
}

/// Writes an inline list: `key: [a, b]`.
pub fn set_list(content: &str, key: &str, items: &[String]) -> Result<String, String> {
    set(content, key, &format!("[{}]", items.join(", ")))
}

/// Removes the first `key:` line. Unchanged if the key or the frontmatter is missing.
pub fn remove(content: &str, key: &str) -> Result<String, String> {
    edit(content, key, None)
}

/// Replaces (or adds) the `key:` line with `new_line`, or removes it when `new_line` is `None`.
fn edit(content: &str, key: &str, new_line: Option<&str>) -> Result<String, String> {
    let (bom, content) = split_bom(content);
    let eol = if content.contains("\r\n") {
        "\r\n"
    } else {
        "\n"
    };
    let lines: Vec<&str> = content.split_inclusive('\n').collect();
    let bare: Vec<&str> = lines
        .iter()
        .map(|l| l.trim_end_matches(['\r', '\n']))
        .collect();

    let Some((start, end)) = bounds(&bare) else {
        if bare.first().map(|l| l.trim_end()) == Some("---") {
            return Err("The frontmatter block has no closing ---.".into());
        }
        return Ok(match new_line {
            Some(line) => format!("{bom}---{eol}{line}{eol}---{eol}{content}"),
            None => format!("{bom}{content}"),
        });
    };

    let existing = (start..end).find(|&i| key_value(bare[i], key).is_some());
    let mut out = String::with_capacity(content.len() + 64);
    out.push_str(bom);
    for (i, line) in lines.iter().enumerate() {
        if Some(i) == existing {
            if let Some(new_line) = new_line {
                out.push_str(new_line);
                out.push_str(&line[bare[i].len()..]);
            }
            continue;
        }
        if let Some(new_line) = new_line.filter(|_| existing.is_none() && i == end) {
            out.push_str(new_line);
            out.push_str(eol);
        }
        out.push_str(line);
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn updates_existing_key_and_keeps_unknown_keys() {
        let input = "---\ntheme: blue\nauthor: Jan\nfoo: bar\n---\n";
        let out = set(input, "author", "Jan de Vries").unwrap();
        assert_eq!(
            out,
            "---\ntheme: blue\nauthor: Jan de Vries\nfoo: bar\n---\n"
        );
    }

    #[test]
    fn adds_missing_key_before_closing_line() {
        let out = set("---\ntheme: blue\n---\n", "author", "Jan").unwrap();
        assert_eq!(out, "---\ntheme: blue\nauthor: Jan\n---\n");
    }

    #[test]
    fn adds_key_to_empty_frontmatter() {
        let out = set("---\n---\n", "author", "Jan").unwrap();
        assert_eq!(out, "---\nauthor: Jan\n---\n");
    }

    #[test]
    fn keeps_body_comments_and_odd_lines() {
        let input = "---\n# comment\nauthor: Old\n  nested: x\nbroken line\n---\n\nBody text\nauthor: not frontmatter\n";
        let out = set(input, "author", "New").unwrap();
        assert_eq!(
            out,
            "---\n# comment\nauthor: New\n  nested: x\nbroken line\n---\n\nBody text\nauthor: not frontmatter\n"
        );
    }

    #[test]
    fn keeps_nested_blocks() {
        let input = "---\nname: Home\nbuilt-from:\n  - D:/Docs            # last used 2026-11-15\n---\n- Kitchen\n";
        let out = set(input, "pinned", "true").unwrap();
        assert_eq!(
            out,
            "---\nname: Home\nbuilt-from:\n  - D:/Docs            # last used 2026-11-15\npinned: true\n---\n- Kitchen\n"
        );
        assert_eq!(get(input, "built-from").as_deref(), Some(""));
    }

    #[test]
    fn keeps_crlf_line_endings() {
        let out = set("---\r\ntheme: blue\r\n---\r\n", "author", "Jan").unwrap();
        assert_eq!(out, "---\r\ntheme: blue\r\nauthor: Jan\r\n---\r\n");
    }

    #[test]
    fn does_not_match_keys_that_only_share_a_prefix() {
        let out = set("---\nauthors: team\n---\n", "author", "Jan").unwrap();
        assert_eq!(out, "---\nauthors: team\nauthor: Jan\n---\n");
    }

    #[test]
    fn creates_frontmatter_when_missing() {
        assert_eq!(
            set("Some text\n", "author", "Jan").unwrap(),
            "---\nauthor: Jan\n---\nSome text\n"
        );
        assert_eq!(set("", "author", "Jan").unwrap(), "---\nauthor: Jan\n---\n");
        assert_eq!(
            set("- a\r\n", "pinned", "true").unwrap(),
            "---\r\npinned: true\r\n---\r\n- a\r\n"
        );
    }

    #[test]
    fn refuses_unclosed_frontmatter() {
        assert!(set("---\ntheme: blue\n", "author", "Jan").is_err());
        assert!(remove("---\ntheme: blue\n", "author").is_err());
    }

    #[test]
    fn clears_value_without_trailing_space() {
        let out = set("---\nauthor: Jan\n---\n", "author", "").unwrap();
        assert_eq!(out, "---\nauthor:\n---\n");
    }

    #[test]
    fn closing_line_without_newline() {
        let out = set("---\ntheme: blue\n---", "author", "Jan").unwrap();
        assert_eq!(out, "---\ntheme: blue\nauthor: Jan\n---");
    }

    #[test]
    fn reads_values() {
        let content = "---\nauthor: \"Jan de Vries\"\ntheme: blue\n---\nauthor: body\n";
        assert_eq!(get(content, "author").as_deref(), Some("Jan de Vries"));
        assert_eq!(get(content, "theme").as_deref(), Some("blue"));
        assert_eq!(get(content, "missing"), None);
        assert_eq!(get("author: x\n", "author"), None);
    }

    #[test]
    fn values_with_colons_round_trip() {
        let out = set("---\n---\n", "author", "Jan: team A").unwrap();
        assert_eq!(out, "---\nauthor: Jan: team A\n---\n");
        assert_eq!(get(&out, "author").as_deref(), Some("Jan: team A"));
    }

    #[test]
    fn duplicate_keys_update_and_read_the_first_only() {
        let out = set("---\nauthor: One\nauthor: Two\n---\n", "author", "New").unwrap();
        assert_eq!(out, "---\nauthor: New\nauthor: Two\n---\n");
        assert_eq!(get(&out, "author").as_deref(), Some("New"));
    }

    #[test]
    fn unchanged_value_gives_identical_text() {
        let input = "---\r\ntheme: blue\r\nauthor: Jan\r\n---\r\nBody\r\n";
        assert_eq!(set(input, "author", "Jan").unwrap(), input);
    }

    #[test]
    fn keeps_byte_order_mark() {
        let input = "\u{feff}---\r\nauthor: Old\r\ntheme: blue\r\n---\r\n";
        let out = set(input, "author", "New").unwrap();
        assert_eq!(out, "\u{feff}---\r\nauthor: New\r\ntheme: blue\r\n---\r\n");
        assert_eq!(get(input, "author").as_deref(), Some("Old"));

        let out = set("\u{feff}Text\n", "author", "Jan").unwrap();
        assert_eq!(out, "\u{feff}---\nauthor: Jan\n---\nText\n");

        let out = remove(input, "theme").unwrap();
        assert_eq!(out, "\u{feff}---\r\nauthor: Old\r\n---\r\n");
    }

    #[test]
    fn reads_raw_values_with_their_quotes() {
        let content = "---\npath: \"D:\\\\Pics\"  \nplain: x\n---\npath: body\n";
        assert_eq!(get_raw(content, "path").as_deref(), Some("\"D:\\\\Pics\""));
        assert_eq!(get_raw(content, "plain").as_deref(), Some("x"));
        assert_eq!(get_raw(content, "missing"), None);
        assert_eq!(get_raw("path: x\n", "path"), None);
    }

    #[test]
    fn reads_booleans() {
        let content = "---\npinned: true\nold: FALSE\nodd: yes\n---\n";
        assert_eq!(get_bool(content, "pinned"), Some(true));
        assert_eq!(get_bool(content, "old"), Some(false));
        assert_eq!(get_bool(content, "odd"), None);
        assert_eq!(get_bool(content, "missing"), None);
    }

    #[test]
    fn writes_booleans() {
        assert_eq!(
            set_bool("---\npinned: false\n---\n", "pinned", true).unwrap(),
            "---\npinned: true\n---\n"
        );
    }

    #[test]
    fn reads_inline_lists() {
        let content =
            "---\nlabels: [quote, kitchen , \"open item\"]\nempty: []\none: solo\nblank:\n---\n";
        assert_eq!(
            get_list(content, "labels").unwrap(),
            vec!["quote", "kitchen", "open item"]
        );
        assert!(get_list(content, "empty").unwrap().is_empty());
        assert_eq!(get_list(content, "one").unwrap(), vec!["solo"]);
        assert!(get_list(content, "blank").unwrap().is_empty());
        assert_eq!(get_list(content, "missing"), None);
    }

    #[test]
    fn writes_inline_lists() {
        let items = vec!["quote".to_string(), "kitchen".to_string()];
        let out = set_list("---\nid: x\n---\n", "labels", &items).unwrap();
        assert_eq!(out, "---\nid: x\nlabels: [quote, kitchen]\n---\n");
        assert_eq!(get_list(&out, "labels").unwrap(), items);
        assert_eq!(
            set_list("---\n---\n", "labels", &[]).unwrap(),
            "---\nlabels: []\n---\n"
        );
    }

    #[test]
    fn removes_keys() {
        let input = "---\r\nname: Home\r\npinned: true\r\nnotes: x\r\n---\r\n- a\r\n";
        assert_eq!(
            remove(input, "pinned").unwrap(),
            "---\r\nname: Home\r\nnotes: x\r\n---\r\n- a\r\n"
        );
        assert_eq!(remove(input, "missing").unwrap(), input);
        assert_eq!(remove("- a\n", "pinned").unwrap(), "- a\n");
    }

    #[test]
    fn finds_bounds() {
        assert_eq!(bounds(&["---", "a: b", "---", "x"]), Some((1, 2)));
        assert_eq!(bounds(&["---", "---"]), Some((1, 1)));
        assert_eq!(bounds(&["x", "---"]), None);
        assert_eq!(bounds(&["---", "a: b"]), None);
    }
}
