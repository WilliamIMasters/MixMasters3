use uuid::Uuid;

use crate::error::DbError;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Ingredient {
    pub id: Uuid,
    pub name: String,
    pub parent_id: Option<Uuid>,
    pub category: String,
    pub description: Option<String>,
}

/// Seeder-only: idempotent upsert keyed on `name` (the natural key for this
/// admin/seeder-managed-only table -- there is no user-facing endpoint that
/// could ever create a conflicting row).
pub async fn upsert(
    pool: &DbPool,
    name: &str,
    category: &str,
    parent_id: Option<Uuid>,
) -> Result<Ingredient, DbError> {
    let existing = sqlx::query_as!(
        Ingredient,
        "SELECT id, name, parent_id, category, description FROM ingredients WHERE name = $1",
        name,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)?;

    if let Some(existing) = existing {
        sqlx::query_as!(
            Ingredient,
            r#"
            UPDATE ingredients SET category = $2, parent_id = $3
            WHERE id = $1
            RETURNING id, name, parent_id, category, description
            "#,
            existing.id,
            category,
            parent_id,
        )
        .fetch_one(pool)
        .await
        .map_err(DbError::Sqlx)
    } else {
        sqlx::query_as!(
            Ingredient,
            r#"
            INSERT INTO ingredients (name, category, parent_id)
            VALUES ($1, $2, $3)
            RETURNING id, name, parent_id, category, description
            "#,
            name,
            category,
            parent_id,
        )
        .fetch_one(pool)
        .await
        .map_err(DbError::Sqlx)
    }
}
