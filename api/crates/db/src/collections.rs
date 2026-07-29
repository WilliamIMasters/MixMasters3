use chrono::{DateTime, Utc};
use uuid::Uuid;

use crate::error::DbError;
use crate::pagination::limit_offset;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Collection {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub org_id: Uuid,
    pub created_by: Uuid,
    pub created_at: DateTime<Utc>,
}

pub async fn create(
    pool: &DbPool,
    org_id: Uuid,
    name: &str,
    description: Option<&str>,
    created_by: Uuid,
) -> Result<Collection, DbError> {
    sqlx::query_as!(
        Collection,
        r#"
        INSERT INTO collections (org_id, name, description, created_by)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, description, org_id, created_by, created_at
        "#,
        org_id,
        name,
        description,
        created_by,
    )
    .fetch_one(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn find_by_id(pool: &DbPool, id: Uuid) -> Result<Option<Collection>, DbError> {
    sqlx::query_as!(
        Collection,
        r#"SELECT id, name, description, org_id, created_by, created_at FROM collections WHERE id = $1"#,
        id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn list_by_org(pool: &DbPool, org_id: Uuid, page: i64) -> Result<Vec<Collection>, DbError> {
    let (limit, offset) = limit_offset(page);
    sqlx::query_as!(
        Collection,
        r#"
        SELECT id, name, description, org_id, created_by, created_at FROM collections
        WHERE org_id = $1
        ORDER BY created_at
        LIMIT $2 OFFSET $3
        "#,
        org_id,
        limit,
        offset,
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn update(
    pool: &DbPool,
    id: Uuid,
    name: &str,
    description: Option<&str>,
) -> Result<Collection, DbError> {
    sqlx::query_as!(
        Collection,
        r#"
        UPDATE collections SET name = $2, description = $3
        WHERE id = $1
        RETURNING id, name, description, org_id, created_by, created_at
        "#,
        id,
        name,
        description,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or(DbError::NotFound)
}

pub async fn delete(pool: &DbPool, id: Uuid) -> Result<(), DbError> {
    let result = sqlx::query!("DELETE FROM collections WHERE id = $1", id)
        .execute(pool)
        .await
        .map_err(DbError::Sqlx)?;
    if result.rows_affected() == 0 {
        return Err(DbError::NotFound);
    }
    Ok(())
}
