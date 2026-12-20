//! Library folder and settings (`context/spec/library-layout.md`).
//!
//! - `config.json` in the app config folder holds machine-local values.
//! - `settings.md` in the library folder holds everything else as frontmatter.

use crate::frontmatter;
use serde::Serialize;
use serde_json::{Map, Value};
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, PoisonError};
use tauri::{AppHandle, Manager};

/// Held while `config.json` is read, changed and written, so two saves at the same moment
/// (e.g. the theme and a panel width) can't undo each other.
static CONFIG_LOCK: Mutex<()> = Mutex::new(());

const CONFIG_FILE: &str = "config.json";
const SETTINGS_FILE: &str = "settings.md";
const AUTHOR_KEY: &str = "author";

const LIBRARY_FOLDER_KEY: &str = "libraryFolder";
const PANEL_WIDTHS_KEY: &str = "panelWidths";
const OPEN_TABS_KEY: &str = "openTabs";
const RIGHT_PANEL_OPEN_KEY: &str = "rightPanelOpen";
const THEME_KEY: &str = "theme";
const THEMES: [&str; 2] = ["light", "dark"];
/// The longest item ID kept in `openTabs`.
const MAX_TAB_ID_LEN: usize = 200;

/// Machine-local `config.json` as a plain JSON object: every key, known or not, is kept on
/// save, and a value of the wrong type reads as its default instead of failing.
type Config = Map<String, Value>;

/// Settings as the frontend sees them. Empty strings mean "not set".
#[derive(Debug, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Settings {
    pub library_folder: String,
    pub author: String,
    pub right_panel_open: bool,
    pub theme: String,
}

/// The panels' widths in whole pixels.
#[derive(Debug, Serialize, PartialEq)]
pub struct PanelWidths {
    pub left: u32,
    pub right: u32,
}

/// The open tabs as saved: item IDs in order, and the active one's index (0 when none).
#[derive(Debug, Serialize, PartialEq)]
pub struct OpenTabs {
    pub items: Vec<String>,
    pub active: usize,
}

// ---------- Commands ----------

#[tauri::command]
pub async fn get_settings(app: AppHandle) -> Result<Settings, String> {
    Ok(load_settings(&read_config(&app)))
}

/// Sets the library folder and creates `settings.md` there if it is missing.
#[tauri::command]
pub async fn set_library_folder(app: AppHandle, path: String) -> Result<Settings, String> {
    let library = normalise_library_path(&path)?;
    let dir = Path::new(&library);
    if !dir.is_dir() {
        return Err(format!("Folder not found: {path}"));
    }
    prepare_library(dir)?;
    let config = update_config(&app, |config| {
        let changed = set_value(config, LIBRARY_FOLDER_KEY, Value::from(library.clone()));
        Ok((config.clone(), changed))
    })?;
    Ok(load_settings(&config))
}

/// Sets `author` in `settings.md`, changing only that line.
#[tauri::command]
pub async fn set_author(app: AppHandle, name: String) -> Result<Settings, String> {
    let author = validate_author(&name)?;
    let config = read_config(&app);
    let library = library_folder(&config);
    if library.is_empty() {
        return Err("Choose a library folder first.".into());
    }
    let dir = Path::new(&library);
    prepare_library(dir)?;
    let file = dir.join(SETTINGS_FILE);
    let content =
        fs::read_to_string(&file).map_err(|e| format!("Could not read settings.md: {e}"))?;
    let updated = write_author(&content, &author)?;
    if updated != content {
        fs::write(&file, updated).map_err(|e| format!("Could not save settings.md: {e}"))?;
    }
    Ok(load_settings(&config))
}

/// Remembers whether the right panel is open on a wide window.
#[tauri::command]
pub async fn set_right_panel_open(app: AppHandle, open: bool) -> Result<(), String> {
    update_config(&app, |config| {
        Ok((
            (),
            set_value(config, RIGHT_PANEL_OPEN_KEY, Value::from(open)),
        ))
    })
}

/// Remembers the light or dark look: `"light"` or `"dark"`.
#[tauri::command]
pub async fn set_theme(app: AppHandle, theme: String) -> Result<(), String> {
    if !THEMES.contains(&theme.as_str()) {
        return Err(format!("Unknown theme: {theme}"));
    }
    update_config(&app, |config| {
        Ok(((), set_value(config, THEME_KEY, Value::from(theme))))
    })
}

/// The panels' widths; defaults when not saved.
#[tauri::command]
pub async fn get_panel_widths(app: AppHandle) -> Result<PanelWidths, String> {
    let config = read_config(&app);
    Ok(PanelWidths {
        left: panel_width(&config, Panel::Left),
        right: panel_width(&config, Panel::Right),
    })
}

/// Remembers one panel's width (`"left"` or `"right"`), clamped to its limits. Writes
/// `config.json` only when the value changed. Returns the width as saved.
#[tauri::command]
pub async fn set_panel_width(app: AppHandle, panel: String, width: f64) -> Result<u32, String> {
    let panel = Panel::parse(&panel)?;
    update_config(&app, |config| store_panel_width(config, panel, width))
}

/// The tabs of last time; no tabs when none were saved or they can't be read.
#[tauri::command]
pub async fn get_open_tabs(app: AppHandle) -> Result<OpenTabs, String> {
    Ok(open_tabs(&read_config(&app)))
}

/// Remembers the open tabs and the active one. Writes only when they changed.
#[tauri::command]
pub async fn set_open_tabs(
    app: AppHandle,
    items: Vec<String>,
    active: usize,
) -> Result<(), String> {
    update_config(&app, |config| {
        Ok(((), store_open_tabs(config, &items, active)))
    })
}

// ---------- config.json ----------

fn config_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_config_dir()
        .map_err(|e| format!("Could not find the app config folder: {e}"))?;
    Ok(dir.join(CONFIG_FILE))
}

/// Reads `config.json` strictly: `Ok(None)` when it doesn't exist, an error when it can't be
/// read or isn't a JSON object.
fn try_read_config(app: &AppHandle) -> Result<Option<Config>, String> {
    let path = config_path(app)?;
    if !path.exists() {
        return Ok(None);
    }
    let text = fs::read_to_string(&path).map_err(|e| format!("Could not read config.json: {e}"))?;
    parse_config(&text).map(Some)
}

/// The config for reading: missing or unreadable gives all defaults.
fn read_config(app: &AppHandle) -> Config {
    try_read_config(app).ok().flatten().unwrap_or_default()
}

fn parse_config(text: &str) -> Result<Config, String> {
    match serde_json::from_str::<Value>(text) {
        Ok(Value::Object(map)) => Ok(map),
        Ok(_) => Err("config.json is not a JSON object.".into()),
        Err(e) => Err(format!("config.json is not valid: {e}")),
    }
}

fn write_config(app: &AppHandle, config: &Config) -> Result<(), String> {
    let path = config_path(app)?;
    if let Some(dir) = path.parent() {
        fs::create_dir_all(dir)
            .map_err(|e| format!("Could not create the app config folder: {e}"))?;
    }
    let text = serde_json::to_string_pretty(config).map_err(|e| e.to_string())?;
    fs::write(&path, text).map_err(|e| format!("Could not save config.json: {e}"))
}

/// Reads `config.json`, applies `change` and writes it back when `change` says it changed.
/// A config that can't be read is never overwritten: the change fails instead.
fn update_config<T>(
    app: &AppHandle,
    change: impl FnOnce(&mut Config) -> Result<(T, bool), String>,
) -> Result<T, String> {
    let _lock = CONFIG_LOCK.lock().unwrap_or_else(PoisonError::into_inner);
    let mut config = try_read_config(app)?.unwrap_or_default();
    let (value, changed) = change(&mut config)?;
    if changed {
        write_config(app, &config)?;
    }
    Ok(value)
}

/// Sets one key; returns whether the config changed.
fn set_value(config: &mut Config, key: &str, value: Value) -> bool {
    if config.get(key) == Some(&value) {
        return false;
    }
    config.insert(key.into(), value);
    true
}

fn library_folder(config: &Config) -> String {
    config
        .get(LIBRARY_FOLDER_KEY)
        .and_then(Value::as_str)
        .unwrap_or_default()
        .to_string()
}

fn right_panel_open(config: &Config) -> bool {
    config
        .get(RIGHT_PANEL_OPEN_KEY)
        .and_then(Value::as_bool)
        .unwrap_or(true)
}

fn theme(config: &Config) -> String {
    let saved = config.get(THEME_KEY).and_then(Value::as_str);
    match saved {
        Some(theme) if THEMES.contains(&theme) => theme.to_string(),
        _ => THEMES[0].to_string(),
    }
}

/// A resizable desktop panel.
#[derive(Debug, Clone, Copy, PartialEq)]
enum Panel {
    Left,
    Right,
}

impl Panel {
    fn parse(name: &str) -> Result<Self, String> {
        match name {
            "left" => Ok(Self::Left),
            "right" => Ok(Self::Right),
            _ => Err(format!("Unknown panel: {name}")),
        }
    }

    /// The key inside `panelWidths`.
    fn key(self) -> &'static str {
        match self {
            Self::Left => "left",
            Self::Right => "right",
        }
    }

    /// (minimum, default, maximum) in pixels. Same as `PANEL_LIMITS` in `panel-widths.ts`.
    fn limits(self) -> (u32, u32, u32) {
        match self {
            Self::Left => (180, 224, 480),
            Self::Right => (260, 320, 640),
        }
    }
}

/// The saved width, or the default when it is missing, not a whole number or out of range.
fn panel_width(config: &Config, panel: Panel) -> u32 {
    let (min, default, max) = panel.limits();
    config
        .get(PANEL_WIDTHS_KEY)
        .and_then(|widths| widths.get(panel.key()))
        .and_then(Value::as_u64)
        .filter(|width| (u64::from(min)..=u64::from(max)).contains(width))
        .map_or(default, |width| width as u32)
}

/// Sets a panel's width, rounded and clamped to its limits. Other keys in `panelWidths` stay;
/// a `panelWidths` that isn't an object is replaced. Returns the stored width and whether the
/// config changed.
fn store_panel_width(config: &mut Config, panel: Panel, width: f64) -> Result<(u32, bool), String> {
    if !width.is_finite() {
        return Err("The width must be a number.".into());
    }
    let (min, _, max) = panel.limits();
    let width = width.round().clamp(f64::from(min), f64::from(max)) as u32;
    if !matches!(config.get(PANEL_WIDTHS_KEY), Some(Value::Object(_))) {
        config.insert(PANEL_WIDTHS_KEY.into(), Value::Object(Map::new()));
    }
    let Some(Value::Object(widths)) = config.get_mut(PANEL_WIDTHS_KEY) else {
        return Err("Could not save the panel width.".into());
    };
    let changed = widths.get(panel.key()).and_then(Value::as_u64) != Some(u64::from(width));
    if changed {
        widths.insert(panel.key().into(), Value::from(width));
    }
    Ok((width, changed))
}

fn is_valid_tab_id(id: &str) -> bool {
    !id.trim().is_empty() && id.len() <= MAX_TAB_ID_LEN && !id.chars().any(char::is_control)
}

/// Reads `openTabs`. Items that aren't valid IDs are skipped; `active` counts in the list as
/// saved and falls back to the first tab.
fn open_tabs(config: &Config) -> OpenTabs {
    let saved = config.get(OPEN_TABS_KEY);
    let entries = saved
        .and_then(|tabs| tabs.get("items"))
        .and_then(Value::as_array);
    let wanted = saved
        .and_then(|tabs| tabs.get("active"))
        .and_then(Value::as_u64);
    let mut items = Vec::new();
    let mut active = 0;
    for (index, entry) in entries.into_iter().flatten().enumerate() {
        let Some(id) = entry.as_str().filter(|id| is_valid_tab_id(id)) else {
            continue;
        };
        if wanted == Some(index as u64) {
            active = items.len();
        }
        items.push(id.to_string());
    }
    OpenTabs { items, active }
}

/// Sets `openTabs`; returns whether the config changed. Invalid items are left out, so they
/// can't keep the others from being remembered.
fn store_open_tabs(config: &mut Config, items: &[String], active: usize) -> bool {
    let valid = || {
        items
            .iter()
            .enumerate()
            .filter(|(_, id)| is_valid_tab_id(id))
    };
    let active = valid().position(|(index, _)| index == active).unwrap_or(0);
    let items: Vec<&String> = valid().map(|(_, id)| id).collect();
    let value = serde_json::json!({ "items": items, "active": active });
    set_value(config, OPEN_TABS_KEY, value)
}

// ---------- Library folder and settings.md ----------

/// Creates `settings.md` in the library folder if missing. Never overwrites anything.
fn prepare_library(dir: &Path) -> Result<(), String> {
    let file = dir.join(SETTINGS_FILE);
    if file.exists() {
        return Ok(());
    }
    // create_new: if the file appears in the meantime, it is left alone.
    match fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&file)
    {
        Ok(mut f) => f
            .write_all(b"---\n---\n")
            .map_err(|e| format!("Could not create settings.md: {e}")),
        Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => Ok(()),
        Err(e) => Err(format!("Could not create settings.md: {e}")),
    }
}

/// The settings from the config and the library's `settings.md`. An unreadable `settings.md`
/// gives defaults: loading never fails on it.
fn load_settings(config: &Config) -> Settings {
    let library = library_folder(config);
    let author = if library.is_empty() {
        String::new()
    } else {
        let content =
            fs::read_to_string(Path::new(&library).join(SETTINGS_FILE)).unwrap_or_default();
        read_author(&content)
    };
    Settings {
        library_folder: library,
        author,
        right_panel_open: right_panel_open(config),
        theme: theme(config),
    }
}

fn read_author(content: &str) -> String {
    frontmatter::get(content, AUTHOR_KEY).unwrap_or_default()
}

/// Sets `author`, quoted only when YAML could misread it. Every other line stays.
fn write_author(content: &str, author: &str) -> Result<String, String> {
    frontmatter::set(content, AUTHOR_KEY, &frontmatter::scalar(author))
        .map_err(|e| format!("settings.md: {e}"))
}

/// Validates an absolute folder path and returns it with forward slashes and no trailing slash
/// (except for a drive root like `C:/`).
fn normalise_library_path(path: &str) -> Result<String, String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return Err("Choose a folder.".into());
    }
    let mut normalised = trimmed.replace('\\', "/");
    while normalised.ends_with('/') && !is_root(&normalised) {
        normalised.pop();
    }
    if !is_absolute(&normalised) {
        return Err("Choose a full folder path, like D:/Library.".into());
    }
    Ok(normalised)
}

fn is_root(path: &str) -> bool {
    let bytes = path.as_bytes();
    bytes.len() == 3 && bytes[0].is_ascii_alphabetic() && bytes[1] == b':' && bytes[2] == b'/'
}

fn is_absolute(path: &str) -> bool {
    let bytes = path.as_bytes();
    let drive =
        bytes.len() >= 3 && bytes[0].is_ascii_alphabetic() && bytes[1] == b':' && bytes[2] == b'/';
    let unc = path.starts_with("//") && path.len() > 2;
    drive || unc
}

fn validate_author(name: &str) -> Result<String, String> {
    let author = name.trim();
    if author.contains(['\n', '\r']) {
        return Err("Your name must be on one line.".into());
    }
    Ok(author.to_string())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn config(text: &str) -> Config {
        parse_config(text).unwrap()
    }

    /// A fresh, empty folder under the system temp folder.
    fn temp_dir(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!(
            "tauri-ai-starter-test-{name}-{}",
            std::process::id()
        ));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn normalises_library_paths() {
        assert_eq!(normalise_library_path(" D:\\Lib\\ ").unwrap(), "D:/Lib");
        assert_eq!(normalise_library_path("D:/").unwrap(), "D:/");
        assert_eq!(normalise_library_path("D:\\").unwrap(), "D:/");
        assert_eq!(
            normalise_library_path("\\\\server\\share\\Lib").unwrap(),
            "//server/share/Lib"
        );
    }

    #[test]
    fn rejects_paths_that_are_not_absolute() {
        assert!(normalise_library_path("").is_err());
        assert!(normalise_library_path("Lib").is_err());
        assert!(normalise_library_path("/Lib").is_err());
        assert!(normalise_library_path("D:Lib").is_err());
    }

    #[test]
    fn missing_keys_read_as_defaults() {
        let empty = config("{}");
        assert_eq!(library_folder(&empty), "");
        assert!(right_panel_open(&empty));
        assert_eq!(theme(&empty), "light");
        assert_eq!(panel_width(&empty, Panel::Left), 224);
        assert_eq!(panel_width(&empty, Panel::Right), 320);
        assert_eq!(
            open_tabs(&empty),
            OpenTabs {
                items: vec![],
                active: 0
            }
        );
    }

    #[test]
    fn values_of_the_wrong_type_read_as_defaults() {
        let odd = config(
            r#"{ "libraryFolder": 5, "rightPanelOpen": "no", "theme": "blue",
                 "panelWidths": [1, 2], "openTabs": "x" }"#,
        );
        assert_eq!(library_folder(&odd), "");
        assert!(right_panel_open(&odd));
        assert_eq!(theme(&odd), "light");
        assert_eq!(panel_width(&odd, Panel::Left), 224);
        assert_eq!(open_tabs(&odd).items, Vec::<String>::new());
    }

    #[test]
    fn reads_saved_values() {
        let saved = config(
            r#"{ "libraryFolder": "D:/Lib", "rightPanelOpen": false, "theme": "dark",
                 "panelWidths": { "left": 300, "right": 400 } }"#,
        );
        assert_eq!(library_folder(&saved), "D:/Lib");
        assert!(!right_panel_open(&saved));
        assert_eq!(theme(&saved), "dark");
        assert_eq!(panel_width(&saved, Panel::Left), 300);
        assert_eq!(panel_width(&saved, Panel::Right), 400);
    }

    #[test]
    fn config_that_is_not_an_object_is_refused() {
        assert!(parse_config("[1, 2]").is_err());
        assert!(parse_config("not json").is_err());
    }

    #[test]
    fn panel_widths_out_of_range_read_as_defaults_each_on_its_own() {
        let odd = config(r#"{ "panelWidths": { "left": 9999, "right": 12.5 } }"#);
        assert_eq!(panel_width(&odd, Panel::Left), 224);
        assert_eq!(panel_width(&odd, Panel::Right), 320);
        let edges = config(r#"{ "panelWidths": { "left": 180, "right": 640 } }"#);
        assert_eq!(panel_width(&edges, Panel::Left), 180);
        assert_eq!(panel_width(&edges, Panel::Right), 640);
        let partly = config(r#"{ "panelWidths": { "left": 179, "right": 300 } }"#);
        assert_eq!(panel_width(&partly, Panel::Left), 224);
        assert_eq!(panel_width(&partly, Panel::Right), 300);
    }

    #[test]
    fn storing_a_width_clamps_rounds_and_changes_only_its_key() {
        let mut c = config(
            r#"{ "libraryFolder": "D:/Lib", "panelWidths": { "right": 400, "extra": 1 },
                 "futureKey": [1, 2] }"#,
        );
        assert_eq!(
            store_panel_width(&mut c, Panel::Left, 250.4),
            Ok((250, true))
        );
        assert_eq!(
            store_panel_width(&mut c, Panel::Left, 250.0),
            Ok((250, false))
        );
        assert_eq!(
            store_panel_width(&mut c, Panel::Right, 9999.0),
            Ok((640, true))
        );
        assert_eq!(
            store_panel_width(&mut c, Panel::Right, 1.0),
            Ok((260, true))
        );
        assert!(store_panel_width(&mut c, Panel::Left, f64::NAN).is_err());
        assert_eq!(c["panelWidths"]["left"], 250);
        assert_eq!(c["panelWidths"]["right"], 260);
        assert_eq!(c["panelWidths"]["extra"], 1);
        assert_eq!(c["libraryFolder"], "D:/Lib");
        assert_eq!(c["futureKey"], serde_json::json!([1, 2]));
    }

    #[test]
    fn storing_a_width_replaces_a_broken_panel_widths() {
        let mut c = config(r#"{ "panelWidths": "wide" }"#);
        assert_eq!(
            store_panel_width(&mut c, Panel::Right, 300.0),
            Ok((300, true))
        );
        assert_eq!(c["panelWidths"], serde_json::json!({ "right": 300 }));
    }

    #[test]
    fn panel_names_are_validated() {
        assert_eq!(Panel::parse("left").unwrap(), Panel::Left);
        assert_eq!(Panel::parse("right").unwrap(), Panel::Right);
        assert!(Panel::parse("Left").is_err());
        assert!(Panel::parse("sidebar").is_err());
    }

    #[test]
    fn setting_a_value_keeps_unknown_keys_and_reports_changes() {
        let mut c = config(r#"{ "theme": "light", "futureKey": { "a": 1 } }"#);
        assert!(set_value(&mut c, THEME_KEY, Value::from("dark")));
        assert!(!set_value(&mut c, THEME_KEY, Value::from("dark")));
        assert_eq!(c["theme"], "dark");
        assert_eq!(c["futureKey"]["a"], 1);
    }

    #[test]
    fn open_tabs_round_trip_and_keep_unknown_keys() {
        let mut c = config(r#"{ "libraryFolder": "D:/Lib", "futureKey": true }"#);
        let items = vec!["projects/budget".to_string(), "research/survey".to_string()];
        assert!(store_open_tabs(&mut c, &items, 1));
        assert!(!store_open_tabs(&mut c, &items, 1));
        assert_eq!(open_tabs(&c), OpenTabs { items, active: 1 });
        assert_eq!(c["futureKey"], true);
        assert_eq!(c["libraryFolder"], "D:/Lib");
    }

    #[test]
    fn broken_tabs_are_skipped_and_the_active_one_follows() {
        let c =
            config(r#"{ "openTabs": { "items": [5, "a", "", "  ", null, "b"], "active": 5 } }"#);
        assert_eq!(
            open_tabs(&c),
            OpenTabs {
                items: vec!["a".into(), "b".into()],
                active: 1
            }
        );
        for active in ["9", "-1", "\"x\"", "null"] {
            let c = config(&format!(
                r#"{{ "openTabs": {{ "items": ["a", "b"], "active": {active} }} }}"#
            ));
            assert_eq!(open_tabs(&c).active, 0, "active: {active}");
        }
    }

    #[test]
    fn storing_tabs_leaves_out_invalid_ones() {
        let mut c = Config::new();
        let long = "x".repeat(MAX_TAB_ID_LEN + 1);
        let items = vec![
            "a".to_string(),
            String::new(),
            long,
            "line\nbreak".into(),
            "b".into(),
        ];
        store_open_tabs(&mut c, &items, 4);
        assert_eq!(
            c["openTabs"],
            serde_json::json!({ "items": ["a", "b"], "active": 1 })
        );
        store_open_tabs(&mut c, &items, 1);
        assert_eq!(c["openTabs"]["active"], 0);
    }

    #[test]
    fn author_reads_from_frontmatter() {
        assert_eq!(
            read_author("---\nauthor: Jan de Vries\n---\n"),
            "Jan de Vries"
        );
        assert_eq!(read_author("---\nauthor: \"Jan: V\"\n---\n"), "Jan: V");
        assert_eq!(read_author("---\n---\n"), "");
        assert_eq!(read_author(""), "");
    }

    #[test]
    fn changing_the_author_changes_only_that_line() {
        let input =
            "---\r\n# my settings\r\nauthor: Jan\r\nfuture-key: [a, b]\r\n---\r\nMy own text.\r\n";
        let out = write_author(input, "Piet").unwrap();
        assert_eq!(
            out,
            "---\r\n# my settings\r\nauthor: Piet\r\nfuture-key: [a, b]\r\n---\r\nMy own text.\r\n"
        );
    }

    #[test]
    fn a_missing_author_is_added_and_bom_is_kept() {
        let input = "\u{feff}---\nunknown: 1\n---\n";
        let out = write_author(input, "Jan").unwrap();
        assert_eq!(out, "\u{feff}---\nunknown: 1\nauthor: Jan\n---\n");
        assert_eq!(read_author(&out), "Jan");
    }

    #[test]
    fn an_author_yaml_could_misread_is_quoted_and_reads_back() {
        for name in ["Jan: V", "#1 fan", "-dash", "'single"] {
            let out = write_author("---\n---\n", name).unwrap();
            assert_eq!(read_author(&out), name, "{out}");
        }
        assert_eq!(
            write_author("---\n---\n", "Jan: V").unwrap(),
            "---\nauthor: \"Jan: V\"\n---\n"
        );
        assert_eq!(
            write_author("---\n---\n", "Jan de Vries").unwrap(),
            "---\nauthor: Jan de Vries\n---\n"
        );
    }

    #[test]
    fn author_must_be_one_line() {
        assert_eq!(validate_author("  Jan  ").unwrap(), "Jan");
        assert!(validate_author("Jan\nPiet").is_err());
    }

    #[test]
    fn prepare_library_creates_settings_md_and_never_overwrites() {
        let dir = temp_dir("prepare");
        prepare_library(&dir).unwrap();
        let file = dir.join(SETTINGS_FILE);
        assert_eq!(fs::read_to_string(&file).unwrap(), "---\n---\n");
        fs::write(&file, "---\nauthor: Jan\n---\nMine\n").unwrap();
        prepare_library(&dir).unwrap();
        assert_eq!(
            fs::read_to_string(&file).unwrap(),
            "---\nauthor: Jan\n---\nMine\n"
        );
        // Only settings.md is created, nothing else.
        assert_eq!(fs::read_dir(&dir).unwrap().count(), 1);
        fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn settings_load_from_config_and_settings_md() {
        let dir = temp_dir("load");
        fs::write(dir.join(SETTINGS_FILE), "---\nauthor: Jan\n---\n").unwrap();
        let library = dir.to_string_lossy().replace('\\', "/");
        let mut c = Config::new();
        set_value(&mut c, LIBRARY_FOLDER_KEY, Value::from(library.clone()));
        set_value(&mut c, THEME_KEY, Value::from("dark"));
        assert_eq!(
            load_settings(&c),
            Settings {
                library_folder: library,
                author: "Jan".into(),
                right_panel_open: true,
                theme: "dark".into(),
            }
        );
        fs::remove_dir_all(&dir).unwrap();
    }
}
