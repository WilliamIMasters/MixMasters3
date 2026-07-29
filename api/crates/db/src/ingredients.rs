use redis::AsyncCommands;
use uuid::Uuid;

use crate::error::DbError;
use crate::DbPool;

fn descendants_cache_key(ingredient_id: Uuid) -> String {
    format!("ingredient_descendants:{ingredient_id}")
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Ingredient {
    pub id: Uuid,
    pub name: String,
    pub parent_id: Option<Uuid>,
    pub category: String,
    pub description: Option<String>,
}

/// Full flat catalog, ordered by name. Read-only for all callers (ingredients
/// are admin/seeder-managed only) -- no filtering/pagination here since the
/// frontend caches this whole list in Dexie for instant autocomplete rather
/// than issuing per-keystroke queries.
pub async fn list_all(pool: &DbPool) -> Result<Vec<Ingredient>, DbError> {
    sqlx::query_as!(
        Ingredient,
        "SELECT id, name, parent_id, category, description FROM ingredients ORDER BY name",
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)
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

/// Resolves `ingredient_id` and all of its descendants (self included, per
/// the recursive CTE below), backed by a Redis Set cache
/// (`ingredient_descendants:<id>`) so hierarchy-aware search/autocomplete
/// stays well under the 200ms target without a materialized closure table.
pub async fn resolve_descendants(
    pool: &DbPool,
    redis: &mut redis::aio::ConnectionManager,
    ingredient_id: Uuid,
) -> Result<Vec<Uuid>, DbError> {
    let cache_key = descendants_cache_key(ingredient_id);
    let cached: Vec<String> = redis.smembers(&cache_key).await.map_err(DbError::Redis)?;
    if !cached.is_empty() {
        return Ok(cached.iter().filter_map(|s| s.parse().ok()).collect());
    }

    let ids: Vec<Uuid> = sqlx::query_scalar!(
        r#"
        WITH RECURSIVE descendants AS (
            SELECT id FROM ingredients WHERE id = $1
            UNION ALL
            SELECT i.id FROM ingredients i
            JOIN descendants d ON i.parent_id = d.id
        )
        SELECT id AS "id!" FROM descendants
        "#,
        ingredient_id,
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)?;

    if !ids.is_empty() {
        let members: Vec<String> = ids.iter().map(Uuid::to_string).collect();
        let _: () = redis.sadd(&cache_key, members).await.map_err(DbError::Redis)?;
    }

    Ok(ids)
}

/// Flushes every cached descendant set. Called once per seeder run (not per
/// individual ingredient upsert) since adding/moving a node also staleness-
/// invalidates all of its ancestors' cached sets -- a full flush is simpler
/// and reliably correct for a table only the seeder ever writes, rarely.
pub async fn invalidate_descendant_cache(
    redis: &mut redis::aio::ConnectionManager,
) -> Result<(), DbError> {
    let keys: Vec<String> = redis
        .keys("ingredient_descendants:*")
        .await
        .map_err(DbError::Redis)?;
    if !keys.is_empty() {
        let _: () = redis.del(keys).await.map_err(DbError::Redis)?;
    }
    Ok(())
}
