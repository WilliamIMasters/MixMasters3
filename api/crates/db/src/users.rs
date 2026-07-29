use chrono::{DateTime, Utc};
use uuid::Uuid;

use crate::error::DbError;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct User {
    pub id: Uuid,
    pub email: String,
    pub username: String,
    pub password_hash: String,
    pub avatar_url: Option<String>,
    pub created_at: DateTime<Utc>,
}

pub async fn create(
    pool: &DbPool,
    email: &str,
    username: &str,
    password_hash: &str,
) -> Result<User, DbError> {
    let result = sqlx::query_as!(
        User,
        r#"
        INSERT INTO users (email, username, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, email, username, password_hash, avatar_url, created_at
        "#,
        email,
        username,
        password_hash,
    )
    .fetch_one(pool)
    .await;

    match result {
        Ok(user) => Ok(user),
        Err(sqlx::Error::Database(db_err)) if db_err.constraint() == Some("users_email_key") => {
            Err(DbError::Conflict("email already registered".into()))
        }
        Err(e) => Err(DbError::Sqlx(e)),
    }
}

pub async fn find_by_email(pool: &DbPool, email: &str) -> Result<Option<User>, DbError> {
    sqlx::query_as!(
        User,
        r#"SELECT id, email, username, password_hash, avatar_url, created_at FROM users WHERE email = $1"#,
        email,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}
