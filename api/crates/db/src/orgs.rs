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
    /// `None` only for the system org -- every standard org always has an
    /// owner, enforced by `orgs_owner_id_matches_org_type`.
    pub owner_id: Option<Uuid>,
}

impl Org {
    pub fn is_system(&self) -> bool {
        self.org_type == "system"
    }

    pub fn is_owner(&self, user_id: Uuid) -> bool {
        self.owner_id == Some(user_id)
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
/// Creates a `standard` org with `created_by` as its initial owner too --
/// ownership only moves afterward via `transfer_owner` (see
/// docs/orgs-ui-design.md §3.2), never by re-running this.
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
        INSERT INTO orgs (name, description, org_type, created_by, invite_code, owner_id)
        VALUES ($1, $2, 'standard', $3, $4, $3)
        RETURNING id, name, description, org_type, created_by, invite_code, created_at, owner_id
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
        INSERT INTO orgs (id, name, description, org_type, created_by, invite_code, owner_id)
        VALUES ($1, $2, $3, 'system', NULL, NULL, NULL)
        ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
        RETURNING id, name, description, org_type, created_by, invite_code, created_at, owner_id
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
        r#"SELECT id, name, description, org_type, created_by, invite_code, created_at, owner_id FROM orgs WHERE id = $1"#,
        id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn find_by_invite_code(pool: &DbPool, invite_code: &str) -> Result<Option<Org>, DbError> {
    sqlx::query_as!(
        Org,
        r#"SELECT id, name, description, org_type, created_by, invite_code, created_at, owner_id FROM orgs WHERE invite_code = $1"#,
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
        RETURNING id, name, description, org_type, created_by, invite_code, created_at, owner_id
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

/// Moves ownership to `new_owner_user_id`. Callers must have already verified
/// (a) the caller is the current owner, (b) `new_owner_user_id` is an
/// existing member, and (c) promoted them to manager if needed -- this
/// function only performs the `owner_id` update itself. The
/// `orgs_owner_id_matches_org_type` CHECK constraint rejects this outright
/// for the system org as defense in depth.
pub async fn transfer_owner(pool: &DbPool, org_id: Uuid, new_owner_user_id: Uuid) -> Result<Org, DbError> {
    sqlx::query_as!(
        Org,
        r#"
        UPDATE orgs SET owner_id = $2
        WHERE id = $1
        RETURNING id, name, description, org_type, created_by, invite_code, created_at, owner_id
        "#,
        org_id,
        new_owner_user_id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or(DbError::NotFound)
}

/// Transfers ownership to `new_owner_user_id`, promoting them to `manager`
/// first if they aren't already -- both statements run in one transaction so
/// a crash between them can never leave the org with a non-manager owner.
/// Mirrors the transactional shape of `org_invites::accept`. Callers must
/// have already verified the caller is the current owner (see
/// `authz::require_org_owner`); this function only checks that the *target*
/// is an existing member, returning `DbError::NotFound` otherwise.
pub async fn transfer_ownership_with_promotion(
    pool: &DbPool,
    org_id: Uuid,
    new_owner_user_id: Uuid,
) -> Result<Org, DbError> {
    let mut tx = pool.begin().await.map_err(DbError::Sqlx)?;

    let membership = sqlx::query!(
        r#"SELECT role FROM org_members WHERE org_id = $1 AND user_id = $2 FOR UPDATE"#,
        org_id,
        new_owner_user_id,
    )
    .fetch_optional(&mut *tx)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or(DbError::NotFound)?;

    if membership.role != "manager" {
        sqlx::query!(
            r#"UPDATE org_members SET role = 'manager' WHERE org_id = $1 AND user_id = $2"#,
            org_id,
            new_owner_user_id,
        )
        .execute(&mut *tx)
        .await
        .map_err(DbError::Sqlx)?;
    }

    let org = sqlx::query_as!(
        Org,
        r#"
        UPDATE orgs SET owner_id = $2
        WHERE id = $1
        RETURNING id, name, description, org_type, created_by, invite_code, created_at, owner_id
        "#,
        org_id,
        new_owner_user_id,
    )
    .fetch_optional(&mut *tx)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or(DbError::NotFound)?;

    tx.commit().await.map_err(DbError::Sqlx)?;
    Ok(org)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct OrgSummary {
    pub org_id: Uuid,
    pub org_name: String,
    pub role: String,
    pub member_count: i64,
    pub menu_count: i64,
}

/// Every org the user belongs to, with role plus member/menu counts --
/// powers the `/orgs` list's `OrgCard`s in one batched query rather than
/// N+1 per-card calls. Not paginated, same reasoning as `list_orgs_for_user`.
pub async fn list_summary_for_user(pool: &DbPool, user_id: Uuid) -> Result<Vec<OrgSummary>, DbError> {
    sqlx::query_as!(
        OrgSummary,
        r#"
        SELECT
            o.id AS org_id,
            o.name AS org_name,
            m.role,
            (SELECT COUNT(*) FROM org_members om WHERE om.org_id = o.id) AS "member_count!",
            (SELECT COUNT(*) FROM collections c WHERE c.org_id = o.id) AS "menu_count!"
        FROM org_members m
        JOIN orgs o ON o.id = m.org_id
        WHERE m.user_id = $1
        ORDER BY o.name
        "#,
        user_id,
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct OrgCounts {
    pub member_count: i64,
    pub menu_count: i64,
    /// Org cocktails with no `collection_id` -- backs the Menus tab's
    /// "Unsorted" virtual entry, which only renders once this is nonzero.
    pub unassigned_cocktail_count: i64,
}

/// Member/menu/unassigned-cocktail counts for a single org -- the Org Detail
/// header's metadata row (§3.1) plus the Menus tab's "Unsorted" entry. Kept
/// separate from `find_by_id` rather than folded into `Org` itself, since
/// most `Org` reads (authz checks, mutation `RETURNING`s) have no use for
/// these counts.
pub async fn counts(pool: &DbPool, org_id: Uuid) -> Result<OrgCounts, DbError> {
    sqlx::query_as!(
        OrgCounts,
        r#"
        SELECT
            (SELECT COUNT(*) FROM org_members WHERE org_id = $1) AS "member_count!",
            (SELECT COUNT(*) FROM collections WHERE org_id = $1) AS "menu_count!",
            (SELECT COUNT(*) FROM cocktails WHERE org_id = $1 AND collection_id IS NULL) AS "unassigned_cocktail_count!"
        "#,
        org_id,
    )
    .fetch_one(pool)
    .await
    .map_err(DbError::Sqlx)
}
