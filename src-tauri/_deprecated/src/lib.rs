// Service folders contain a module with the same name (feat/block_service/block_service.rs).
#![allow(clippy::module_inception)]
#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]
use tauri::Manager;

pub mod feat;
pub mod infra;
pub mod state;

use feat::block_service::block_service as block;
use feat::color_formula_service::color_formula_service as formula;
use feat::color_picker as picker;
use feat::color_service::color_service as color;
use feat::gradient_service::gradient_service as gradient;
use feat::load_state::load_state_service as load;
use feat::palette_service::palette_service as palette;
use feat::setting_service::setting_service as setting;
use infra::data_seed as seed;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(debug_assertions)]
    let builder = tauri::Builder::default().plugin(tauri_plugin_devtools::init());

    #[cfg(not(debug_assertions))]
    let builder = tauri::Builder::default();

    builder
        .invoke_handler(tauri::generate_handler![
            // misc
            seed::get_color_name_data,
            picker::eye_drop_mack,
            load::load_state,
            // block
            block::update_block,
            block::update_blocks_parent,
            block::update_block_order,
            block::get_block_ids,
            block::apply_block_changes,
            block::soft_delete_block,
            block::soft_delete_clipboard,
            block::hard_delete_blocks,
            block::restore_block,
            block::restore_blocks,
            // color
            color::create_color,
            color::get_color,
            color::update_color,
            color::restore_color,
            // palette
            palette::create_palette,
            palette::get_palette,
            palette::get_palette_summery,
            palette::update_palette,
            palette::update_palette_summary,
            palette::restore_palette,
            // gradient
            gradient::create_gradient,
            gradient::create_layer,
            gradient::create_stop,
            gradient::get_gradient,
            gradient::get_layer,
            gradient::get_stop,
            gradient::update_gradient,
            gradient::update_gradient_layer,
            gradient::update_stop,
            gradient::update_gradient_summary,
            gradient::delete_gradient,
            gradient::delete_layer,
            gradient::delete_stop,
            gradient::restore_gradient,
            // color copy formula
            formula::create_color_copy_formula,
            formula::get_all_color_copy_formula,
            formula::update_color_copy_formula,
            formula::delete_color_copy_formula,
            formula::restore_color_copy_formula,
            // settings
            setting::get_setting,
            setting::set_setting,
            setting::delete_setting,
        ])
        .plugin(tauri_plugin_prevent_default::debug())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_single_instance::init(|_app, _args, _cwd| {}))
        .plugin(tauri_plugin_positioner::init())
        .setup(|app| {
            tauri::async_runtime::block_on(async {
                infra::data_seed::init()
                    .await
                    .expect("Error setting up seed");

                infra::db::init_database(app)
                    .await
                    .expect("Failed to initialize database and migrations");
            });

            let window = app.get_webview_window("main").unwrap();
            infra::mac_background::transparent_background(window).unwrap();

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
