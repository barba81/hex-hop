#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]
use tauri::Manager;

pub mod db;
pub mod error;
pub mod window;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(debug_assertions)]
    let builder = tauri::Builder::default().plugin(tauri_plugin_devtools::init());

    #[cfg(not(debug_assertions))]
    let builder = tauri::Builder::default();

    builder
        // Add commands here only when the UI needs them. The old ones are in src-tauri/_deprecated/.
        .invoke_handler(tauri::generate_handler![])
        .plugin(tauri_plugin_prevent_default::debug())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}))
        .plugin(tauri_plugin_positioner::init())
        .setup(|app| {
            tauri::async_runtime::block_on(db::init_database(app))?;

            if let Some(main_window) = app.get_webview_window("main") {
                window::transparent_background(&main_window);
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
