use tauri::AppHandle;

#[tauri::command]
pub async fn eye_drop_mack(_app_handle: AppHandle) -> Result<Option<String>, String> {
    #[cfg(target_os = "macos")]
    {
        Err("NSColorSampler is only available on macOS".to_string())
    }

    #[cfg(not(target_os = "macos"))]
    {
        // Fallback or Error for Windows/Linux
        Err("NSColorSampler is only available on macOS".to_string())
    }
}
