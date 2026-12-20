use crate::{feat::setting_service::setting_repo, infra::error::TauriError, state::DbState};

#[tauri::command]
pub async fn get_setting(
    state: tauri::State<'_, DbState>,
    key: String,
) -> Result<Option<String>, TauriError> {
    let value = setting_repo::get_setting(&key, &state.pool).await?;
    Ok(value)
}

#[tauri::command]
pub async fn set_setting(
    state: tauri::State<'_, DbState>,
    key: String,
    value: String,
) -> Result<(), TauriError> {
    setting_repo::set_setting(&key, &value, &state.pool).await?;
    Ok(())
}

#[tauri::command]
pub async fn delete_setting(
    state: tauri::State<'_, DbState>,
    key: String,
) -> Result<(), TauriError> {
    setting_repo::delete_setting(&key, &state.pool).await?;
    Ok(())
}
