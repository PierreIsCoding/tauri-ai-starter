pub mod frontmatter;
mod settings;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            settings::get_settings,
            settings::set_library_folder,
            settings::set_author,
            settings::get_panel_widths,
            settings::set_panel_width,
            settings::get_open_tabs,
            settings::set_open_tabs,
            settings::set_right_panel_open,
            settings::set_theme,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
