pub async fn get_setting<'a, E>(key: &str, executor: E) -> Result<Option<String>, sqlx::Error>
where
    E: sqlx::Executor<'a, Database = sqlx::Sqlite>,
{
    let value = sqlx::query_scalar!("SELECT value FROM app_setting WHERE key = $1", key)
        .fetch_optional(executor)
        .await?;

    Ok(value)
}

pub async fn set_setting<'a, E>(key: &str, value: &str, executor: E) -> Result<(), sqlx::Error>
where
    E: sqlx::Executor<'a, Database = sqlx::Sqlite>,
{
    sqlx::query!(
        "INSERT INTO app_setting (key, value) VALUES ($1, $2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        key,
        value
    )
    .execute(executor)
    .await?;

    Ok(())
}

pub async fn delete_setting<'a, E>(key: &str, executor: E) -> Result<(), sqlx::Error>
where
    E: sqlx::Executor<'a, Database = sqlx::Sqlite>,
{
    sqlx::query!("DELETE FROM app_setting WHERE key = $1", key)
        .execute(executor)
        .await?;

    Ok(())
}
