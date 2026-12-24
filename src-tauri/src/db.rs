use sqlx::SqlitePool;
use sqlx::sqlite::SqliteConnectOptions;
use std::str::FromStr;
use tauri::{App, Manager};

use crate::error::AppResult;

/// A new file on purpose: "hex-hop.db" has the old schema (see src-tauri/_deprecated/) and is left alone.
const DATA_BASE_NAME: &str = "hex-hop-v2.db";

/// The database connection every command can ask for with `db: tauri::State<'_, DbState>`.
pub struct DbState {
    pub pool: SqlitePool,
}

pub async fn init_database(app: &App) -> AppResult<()> {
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

    app.manage(DbState { pool });

    Ok(())
}
