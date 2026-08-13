use chrono::{DateTime, Utc};
use uuid::Uuid;

use crate::error::DbError;
use crate::pagination::limit_offset;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct OrgMember {
    pub id: Uuid,
    pub org_id: Uuid,
    pub user_id: Uuid,
    pub role: String,
    pub joined_at: DateTime<Utc>,
}

pub async fn create(
    pool: &DbPool,
    org_id: Uuid,
    user_id: Uuid,
    role: &str,
) -> Result<OrgMember, DbError> {
    let result = sqlx::query_as!(
        OrgMember,
        r#"
        INSERT INTO org_members (org_id, user_id, role)
        VALUES ($1, $2, $3)
        RETURNING id, org_id, user_id, role, joined_at
        "#,
        org_id,
        user_id,
        role,
    )
    .fetch_one(pool)
    .await;

    match result {
        Ok(member) => Ok(member),
        Err(sqlx::Error::Database(db_err))
            if db_err.constraint() == Some("org_members_org_id_user_id_key") =>
        {
            Err(DbError::Conflict("already a member of this org".into()))
        }
        Err(e) => Err(DbError::Sqlx(e)),
    }
}

pub async fn find(pool: &DbPool, org_id: Uuid, user_id: Uuid) -> Result<Option<OrgMember>, DbError> {
    sqlx::query_as!(
        OrgMember,
        r#"SELECT id, org_id, user_id, role, joined_at FROM org_members WHERE org_id = $1 AND user_id = $2"#,
        org_id,
        user_id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

pub async fn list_by_org(pool: &DbPool, org_id: Uuid, page: i64) -> Result<Vec<OrgMember>, DbError> {
    let (limit, offset) = limit_offset(page);
    sqlx::query_as!(
        OrgMember,
        r#"
        SELECT id, org_id, user_id, role, joined_at FROM org_members
        WHERE org_id = $1
        ORDER BY joined_at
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

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct MemberWithUsername {
    pub user_id: Uuid,
    pub username: String,
    pub role: String,
    pub joined_at: DateTime<Utc>,
}

/// Same listing as `list_by_org`, plus each member's username -- the
/// Members tab needs a human-readable identity to show instead of a raw
/// `user_id` (orgs-ui-design.md §3.2). Mirrors `org_invites::list_pending_for_org`'s
/// `JOIN users` shape.
pub async fn list_by_org_with_username(
    pool: &DbPool,
    org_id: Uuid,
    page: i64,
) -> Result<Vec<MemberWithUsername>, DbError> {
    let (limit, offset) = limit_offset(page);
    sqlx::query_as!(
        MemberWithUsername,
        r#"
        SELECT m.user_id, u.username, m.role, m.joined_at
        FROM org_members m
        JOIN users u ON u.id = m.user_id
        WHERE m.org_id = $1
        ORDER BY m.joined_at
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

/// All org ids the user is a member of, standard orgs only (system orgs
/// never have `org_members` rows, so this needs no filtering for that).
/// Used to build the "All" search scope's `org_id = ANY(...)` list.
pub async fn list_org_ids_for_user(pool: &DbPool, user_id: Uuid) -> Result<Vec<Uuid>, DbError> {
    sqlx::query_scalar!("SELECT org_id FROM org_members WHERE user_id = $1", user_id)
        .fetch_all(pool)
        .await
        .map_err(DbError::Sqlx)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct MembershipWithOrg {
    pub org_id: Uuid,
    pub org_name: String,
    pub role: String,
}

/// Every org the user belongs to, with the org's name and the user's role
/// in it -- powers the frontend org switcher. Not paginated: a user's own
/// membership count is inherently small, unlike org-scoped lists.
pub async fn list_orgs_for_user(pool: &DbPool, user_id: Uuid) -> Result<Vec<MembershipWithOrg>, DbError> {
    sqlx::query_as!(
        MembershipWithOrg,
        r#"
        SELECT o.id AS org_id, o.name AS org_name, m.role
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

pub async fn update_role(
    pool: &DbPool,
    org_id: Uuid,
    user_id: Uuid,
    role: &str,
) -> Result<OrgMember, DbError> {
    sqlx::query_as!(
        OrgMember,
        r#"
        UPDATE org_members SET role = $3
        WHERE org_id = $1 AND user_id = $2
        RETURNING id, org_id, user_id, role, joined_at
        "#,
        org_id,
        user_id,
        role,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or(DbError::NotFound)
}

pub async fn delete(pool: &DbPool, org_id: Uuid, user_id: Uuid) -> Result<(), DbError> {
    let result = sqlx::query!(
        "DELETE FROM org_members WHERE org_id = $1 AND user_id = $2",
        org_id,
        user_id,
    )
    .execute(pool)
    .await
    .map_err(DbError::Sqlx)?;
    if result.rows_affected() == 0 {
        return Err(DbError::NotFound);
    }
    Ok(())
}
