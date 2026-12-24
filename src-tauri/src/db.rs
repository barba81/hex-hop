use sqlx::SqlitePool;
use sqlx::sqlite::SqliteConnectOptions;
use std::str::FromStr;
use tauri::{App, Manager};

use crate::error::AppResult;

/// Comes from `src-tauri/.env`, read by `build.rs` when the app is compiled.
const DATA_BASE_NAME: &str = env!("DATABASE_NAME");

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
