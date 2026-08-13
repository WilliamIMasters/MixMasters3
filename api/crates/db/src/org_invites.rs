use chrono::{DateTime, Utc};
use uuid::Uuid;

use crate::error::DbError;
use crate::org_members::OrgMember;
use crate::pagination::limit_offset;
use crate::DbPool;

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct OrgInvite {
    pub id: Uuid,
    pub org_id: Uuid,
    pub invited_user_id: Uuid,
    pub invited_by: Uuid,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub responded_at: Option<DateTime<Utc>>,
}

/// Creates a pending invite. The `org_invites_one_pending_per_org_user`
/// partial unique index is what actually prevents double-inviting -- this
/// just maps that violation to a typed error.
pub async fn create(
    pool: &DbPool,
    org_id: Uuid,
    invited_user_id: Uuid,
    invited_by: Uuid,
) -> Result<OrgInvite, DbError> {
    let result = sqlx::query_as!(
        OrgInvite,
        r#"
        INSERT INTO org_invites (org_id, invited_user_id, invited_by)
        VALUES ($1, $2, $3)
        RETURNING id, org_id, invited_user_id, invited_by, status, created_at, responded_at
        "#,
        org_id,
        invited_user_id,
        invited_by,
    )
    .fetch_one(pool)
    .await;

    match result {
        Ok(invite) => Ok(invite),
        Err(sqlx::Error::Database(db_err))
            if db_err.constraint() == Some("org_invites_one_pending_per_org_user") =>
        {
            Err(DbError::Conflict(
                "user already has a pending invite to this org".into(),
            ))
        }
        Err(e) => Err(DbError::Sqlx(e)),
    }
}

pub async fn find_by_id(pool: &DbPool, id: Uuid) -> Result<Option<OrgInvite>, DbError> {
    sqlx::query_as!(
        OrgInvite,
        r#"SELECT id, org_id, invited_user_id, invited_by, status, created_at, responded_at FROM org_invites WHERE id = $1"#,
        id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct PendingInviteWithOrg {
    pub id: Uuid,
    pub org_id: Uuid,
    pub org_name: String,
    pub invited_by_username: String,
    pub created_at: DateTime<Utc>,
}

/// Every pending invite addressed to the user, across all orgs -- powers the
/// notification cards on `/orgs`. Not paginated: like `list_orgs_for_user`,
/// a single user's pending invites are inherently few.
pub async fn list_pending_for_user(pool: &DbPool, user_id: Uuid) -> Result<Vec<PendingInviteWithOrg>, DbError> {
    sqlx::query_as!(
        PendingInviteWithOrg,
        r#"
        SELECT i.id, i.org_id, o.name AS org_name, u.username AS invited_by_username, i.created_at
        FROM org_invites i
        JOIN orgs o ON o.id = i.org_id
        JOIN users u ON u.id = i.invited_by
        WHERE i.invited_user_id = $1 AND i.status = 'pending'
        ORDER BY i.created_at
        "#,
        user_id,
    )
    .fetch_all(pool)
    .await
    .map_err(DbError::Sqlx)
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct PendingInviteWithInvitee {
    pub id: Uuid,
    pub invited_user_id: Uuid,
    pub invited_username: String,
    pub created_at: DateTime<Utc>,
}

/// Pending invites for an org -- the Members tab's "Pending" rows.
pub async fn list_pending_for_org(
    pool: &DbPool,
    org_id: Uuid,
    page: i64,
) -> Result<Vec<PendingInviteWithInvitee>, DbError> {
    let (limit, offset) = limit_offset(page);
    sqlx::query_as!(
        PendingInviteWithInvitee,
        r#"
        SELECT i.id, i.invited_user_id, u.username AS invited_username, i.created_at
        FROM org_invites i
        JOIN users u ON u.id = i.invited_user_id
        WHERE i.org_id = $1 AND i.status = 'pending'
        ORDER BY i.created_at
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

/// Accepts a pending invite: marks it `accepted` and inserts the resulting
/// `org_members` row as bartender, atomically. Callers must already have
/// verified the accepting user is the invited user -- that's an
/// authorization decision, not a data-layer one (see `api::authz`).
///
/// Returns `DbError::Conflict` if the invite isn't currently pending (already
/// actioned, or a race with a concurrent accept/decline), and also if the
/// invited user is already a member some other way (e.g. joined via invite
/// code while the invite sat pending).
pub async fn accept(pool: &DbPool, invite_id: Uuid) -> Result<OrgMember, DbError> {
    let mut tx = pool.begin().await.map_err(DbError::Sqlx)?;

    let invite = sqlx::query_as!(
        OrgInvite,
        r#"
        UPDATE org_invites SET status = 'accepted', responded_at = now()
        WHERE id = $1 AND status = 'pending'
        RETURNING id, org_id, invited_user_id, invited_by, status, created_at, responded_at
        "#,
        invite_id,
    )
    .fetch_optional(&mut *tx)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or_else(|| DbError::Conflict("invite is not pending".into()))?;

    let member_result = sqlx::query_as!(
        OrgMember,
        r#"
        INSERT INTO org_members (org_id, user_id, role)
        VALUES ($1, $2, 'bartender')
        RETURNING id, org_id, user_id, role, joined_at
        "#,
        invite.org_id,
        invite.invited_user_id,
    )
    .fetch_one(&mut *tx)
    .await;

    let member = match member_result {
        Ok(member) => member,
        Err(sqlx::Error::Database(db_err))
            if db_err.constraint() == Some("org_members_org_id_user_id_key") =>
        {
            return Err(DbError::Conflict("already a member of this org".into()));
        }
        Err(e) => return Err(DbError::Sqlx(e)),
    };

    tx.commit().await.map_err(DbError::Sqlx)?;
    Ok(member)
}

/// Declines a pending invite. Same not-pending guard as `accept`.
pub async fn decline(pool: &DbPool, invite_id: Uuid) -> Result<OrgInvite, DbError> {
    sqlx::query_as!(
        OrgInvite,
        r#"
        UPDATE org_invites SET status = 'declined', responded_at = now()
        WHERE id = $1 AND status = 'pending'
        RETURNING id, org_id, invited_user_id, invited_by, status, created_at, responded_at
        "#,
        invite_id,
    )
    .fetch_optional(pool)
    .await
    .map_err(DbError::Sqlx)?
    .ok_or_else(|| DbError::Conflict("invite is not pending".into()))
}
