use sqlx::SqlitePool;
use sqlx::sqlite::SqliteConnectOptions;
use std::str::FromStr;
use tauri::{App, Manager};

use crate::feat::block_service::repo::delete_repo::hard_delete_blocks;
use crate::feat::color_formula_service::color_formula_repo::hard_delete_color_formulas_repo;
use crate::state::DbState;

const DATA_BASE_NAME: &str = "hex-hop.db";

pub async fn init_database(app: &App) -> Result<(), Box<dyn std::error::Error>> {
    let app_dir = app.path().app_data_dir()?;
    if !app_dir.exists() {
        std::fs::create_dir_all(&app_dir)?;
    }

    let db_path = app_dir.join(DATA_BASE_NAME);
    let database_url = format!("sqlite:{}", db_path.to_string_lossy());

    let connection_options = SqliteConnectOptions::from_str(&database_url)?
        .foreign_keys(true)
        .create_if_missing(true);

    let pool = SqlitePool::connect_with(connection_options).await?;

    sqlx::migrate!("./migrations").run(&pool).await?;

    purge_soft_deleted(&pool).await?;

    app.manage(DbState { pool });

    Ok(())
}

/// Undo history does not survive a restart, so soft deleted rows can never come
/// back. Remove them for good. Foreign keys cascade to the color, palette and
/// gradient rows, and to the children of purged palettes.
async fn purge_soft_deleted(pool: &SqlitePool) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;
    hard_delete_blocks(&mut *tx).await?;
    hard_delete_color_formulas_repo(&mut *tx).await?;
    tx.commit().await?;
    Ok(())
}
