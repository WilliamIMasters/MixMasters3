use chrono::{DateTime, Utc};
use rand::{distributions::Alphanumeric, Rng};
use uuid::Uuid;

use crate::error::DbError;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Org {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub org_type: String,
    pub created_by: Option<Uuid>,
    pub invite_code: Option<String>,
    pub created_at: DateTime<Utc>,
}

impl Org {
    pub fn is_system(&self) -> bool {
        self.org_type == "system"
    }
}

fn generate_invite_code() -> String {
    rand::thread_rng()
        .sample_iter(&Alphanumeric)
        .take(8)
        .map(char::from)
        .collect()
}

/// Always creates a `standard` org -- there is no parameter for `org_type`,
/// so a client can never request anything else through this path.
pub async fn create(
    pool: &DbPool,
    name: &str,
    description: Option<&str>,
    created_by: Uuid,
) -> Result<Org, DbError> {
    let invite_code = generate_invite_code();
    sqlx::query_as!(
        Org,
        r#"
        INSERT INTO orgs (name, description, org_type, created_by, invite_code)
        VALUES ($1, $2, 'standard', $3, $4)
        RETURNING id, name, description, org_type, created_by, invite_code, created_at
        "#,
        name,
        description,
        created_by,
        invite_code,
    )
    .fetch_one(pool)
    .await
    .map_err(DbError::Sqlx)
}

/// Seeder-only: upserts the one system org at its fixed id. `org_type`,
/// `invite_code` (always NULL), and `created_by` (always NULL) never change
/// after the first insert -- only `name`/`description` are refreshed on
/// subsequent runs. Nothing in the `api` crate calls this.
pub async fn upsert_system_org(
    pool: &DbPool,
    id: Uuid,
    name: &str,
    description: Option<&str>,
) -> Result<Org, DbError> {
    sqlx::query_as!(
        Org,
        r#"
        INSERT INTO orgs (id, name, description, org_type, created_by, invite_code)
        VALUES ($1, $2, $3, 'system', NULL, NULL)
        ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
        RETURNING id, name, description, org_type, created_by, invite_code, created_at
        "#,
        id,
        name,
        description,
    )
    .fetch_one(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn find_by_id(pool: &DbPool, id: Uuid) -> Result<Option<Org>, DbError> {
    sqlx::query_as!(
        Org,
        r#"SELECT id, name, description, org_type, created_by, invite_code, created_at FROM orgs WHERE id = $1"#,
        id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn find_by_invite_code(pool: &DbPool, invite_code: &str) -> Result<Option<Org>, DbError> {
    sqlx::query_as!(
        Org,
        r#"SELECT id, name, description, org_type, created_by, invite_code, created_at FROM orgs WHERE invite_code = $1"#,
        invite_code,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn update(
    pool: &DbPool,
    id: Uuid,
    name: &str,
    description: Option<&str>,
) -> Result<Org, DbError> {
    sqlx::query_as!(
        Org,
        r#"
        UPDATE orgs SET name = $2, description = $3
        WHERE id = $1
        RETURNING id, name, description, org_type, created_by, invite_code, created_at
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
    let result = sqlx::query!("DELETE FROM orgs WHERE id = $1", id)
        .execute(pool)
        .await
        .map_err(DbError::Sqlx)?;
    if result.rows_affected() == 0 {
        return Err(DbError::NotFound);
    }
    Ok(())
}
