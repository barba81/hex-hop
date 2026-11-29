use crate::{
    feat::block_service::{
        model::block_update_model::{
            BlockChangesModel, BlockUpdateModel, ReorderBlockUpdateModel,
        },
        repo::{delete_repo, update_repo},
    },
    infra::error::TauriError,
    state::DbState,
};

#[tauri::command]
pub async fn soft_delete_block(
    state: tauri::State<'_, DbState>,
    block_id: i64,
) -> Result<(), TauriError> {
    delete_repo::soft_delete_block(block_id, true, &state.pool).await?;
    Ok(())
}

#[tauri::command]
pub async fn soft_delete_clipboard(
    state: tauri::State<'_, DbState>,
) -> Result<Vec<i64>, TauriError> {
    let ids = delete_repo::soft_delete_clipboard(&state.pool).await?;
    Ok(ids)
}

#[tauri::command]
pub async fn hard_delete_blocks(state: tauri::State<'_, DbState>) -> Result<(), TauriError> {
    delete_repo::hard_delete_blocks(&state.pool).await?;

    Ok(())
}

#[tauri::command]
pub async fn restore_block(
    state: tauri::State<'_, DbState>,
    block_id: i64,
) -> Result<(), TauriError> {
    delete_repo::soft_delete_block(block_id, false, &state.pool).await?;
    Ok(())
}

#[tauri::command]
pub async fn restore_blocks(
    state: tauri::State<'_, DbState>,
    block_ids: Vec<i64>,
) -> Result<(), TauriError> {
    delete_repo::soft_delete_blocks(&block_ids, false, &state.pool).await?;
    Ok(())
}

#[tauri::command]
pub async fn update_block(
    state: tauri::State<'_, DbState>,
    request: BlockUpdateModel,
) -> Result<(), TauriError> {
    update_repo::update_block(
        request.block_id,
        request.block_order,
        request.parent_palette_id,
        &state.pool,
    )
    .await?;

    Ok(())
}

#[tauri::command]
pub async fn update_blocks_parent(
    state: tauri::State<'_, DbState>,
    palette_id: Option<String>,
    block_ids: Vec<i64>,
) -> Result<(), TauriError> {
    update_repo::update_blocks_parent(palette_id, &block_ids, &state.pool).await?;
    Ok(())
}

#[tauri::command]
pub async fn update_block_order(
    state: tauri::State<'_, DbState>,
    reorder_blocks: Vec<ReorderBlockUpdateModel>,
) -> Result<(), TauriError> {
    update_repo::update_block_order(&reorder_blocks, &state.pool).await?;
    Ok(())
}

#[tauri::command]
pub async fn get_block_ids(
    state: tauri::State<'_, DbState>,
    palette_id: Option<String>,
) -> Result<Vec<i64>, TauriError> {
    let ids = update_repo::get_block_ids(palette_id, &state.pool).await?;
    Ok(ids)
}

#[tauri::command]
pub async fn apply_block_changes(
    state: tauri::State<'_, DbState>,
    changes: BlockChangesModel,
) -> Result<(), TauriError> {
    let mut tx = state.pool.begin().await?;

    delete_repo::soft_delete_blocks(&changes.restore, false, &mut *tx).await?;
    for block_move in changes.moves {
        update_repo::move_block(block_move.block_id, block_move.parent_palette_id, &mut *tx)
            .await?;
    }
    update_repo::update_block_order(&changes.orders, &mut *tx).await?;
    delete_repo::soft_delete_blocks(&changes.soft_delete, true, &mut *tx).await?;

    tx.commit().await?;

    Ok(())
}
