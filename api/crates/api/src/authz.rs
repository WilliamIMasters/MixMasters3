use db::{orgs::Org, DbPool};
use uuid::Uuid;

use crate::error::ApiError;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Role {
    Bartender,
    Supervisor,
    Manager,
}

impl Role {
    pub fn parse(s: &str) -> Option<Role> {
        match s {
            "bartender" => Some(Role::Bartender),
            "supervisor" => Some(Role::Supervisor),
            "manager" => Some(Role::Manager),
            _ => None,
        }
    }

    pub fn as_str(&self) -> &'static str {
        match self {
            Role::Bartender => "bartender",
            Role::Supervisor => "supervisor",
            Role::Manager => "manager",
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct OrgContext {
    pub org_id: Uuid,
    pub role: Role,
}

/// The separate, earlier system-org write guard: no mutation is ever allowed
/// against the system org, regardless of the caller's role. Always called
/// before any role comparison.
pub fn ensure_not_system_org(org: &Org) -> Result<(), ApiError> {
    if org.is_system() {
        return Err(ApiError::Forbidden);
    }
    Ok(())
}

/// The one shared authorization check used by every mutation endpoint across
/// orgs/org_members/collections/org-scoped cocktails. Fetches the org, runs
/// the system-org guard first, then requires the caller's membership role to
/// be at least `min_role`.
pub async fn require_org_write_role(
    pool: &DbPool,
    org_id: Uuid,
    user_id: Uuid,
    min_role: Role,
) -> Result<OrgContext, ApiError> {
    let org = db::orgs::find_by_id(pool, org_id)
        .await?
        .ok_or(ApiError::NotFound)?;
    ensure_not_system_org(&org)?;

    let membership = db::org_members::find(pool, org_id, user_id)
        .await?
        .ok_or(ApiError::Forbidden)?;
    let role = Role::parse(&membership.role).ok_or(ApiError::Internal)?;
    if role < min_role {
        return Err(ApiError::Forbidden);
    }
    Ok(OrgContext { org_id, role })
}

/// The owner-only guard for Transfer Ownership: system-org protection first
/// (same as every other org write), then require the caller to actually hold
/// `owner_id` -- being a manager isn't enough, only the owner may transfer.
pub async fn require_org_owner(pool: &DbPool, org_id: Uuid, user_id: Uuid) -> Result<Org, ApiError> {
    let org = db::orgs::find_by_id(pool, org_id)
        .await?
        .ok_or(ApiError::NotFound)?;
    ensure_not_system_org(&org)?;
    if !org.is_owner(user_id) {
        return Err(ApiError::Forbidden);
    }
    Ok(org)
}

/// Blocks a role-change or removal from targeting the org's current owner --
/// regardless of whether the owner is acting on themself or another manager
/// is acting on the owner. `transfer_owner` is the only way `owner_id` ever
/// changes (see docs/orgs-ui-design.md §3.2 "Always exactly one owner"), so
/// every other member-mutation endpoint must treat the owner's row as
/// off-limits.
pub async fn ensure_target_not_owner(pool: &DbPool, org_id: Uuid, target_user_id: Uuid) -> Result<(), ApiError> {
    let org = db::orgs::find_by_id(pool, org_id)
        .await?
        .ok_or(ApiError::NotFound)?;
    if org.is_owner(target_user_id) {
        return Err(ApiError::Forbidden);
    }
    Ok(())
}

/// The read counterpart: membership of any role is sufficient, and the
/// system org is always readable (it has no members -- that's the whole
/// point of a public reference library).
pub async fn require_org_read_access(pool: &DbPool, org_id: Uuid, user_id: Uuid) -> Result<Org, ApiError> {
    let org = db::orgs::find_by_id(pool, org_id)
        .await?
        .ok_or(ApiError::NotFound)?;
    if org.is_system() {
        return Ok(org);
    }
    db::org_members::find(pool, org_id, user_id)
        .await?
        .ok_or(ApiError::Forbidden)?;
    Ok(org)
}

/// Authorizes a write to a cocktail: owner-only for personal cocktails,
/// `min_role`+ (via the shared org check) for org cocktails.
pub async fn authorize_cocktail_write(
    pool: &DbPool,
    owner_id: Option<Uuid>,
    org_id: Option<Uuid>,
    user_id: Uuid,
    min_role: Role,
) -> Result<(), ApiError> {
    match (owner_id, org_id) {
        (Some(owner_id), None) => {
            if owner_id != user_id {
                return Err(ApiError::Forbidden);
            }
            Ok(())
        }
        (None, Some(org_id)) => {
            require_org_write_role(pool, org_id, user_id, min_role).await?;
            Ok(())
        }
        _ => Err(ApiError::Internal),
    }
}

/// Authorizes a read of a cocktail: owner, any org member, or -- if the
/// cocktail belongs to the system org -- anyone (see `require_org_read_access`).
pub async fn authorize_cocktail_read(
    pool: &DbPool,
    owner_id: Option<Uuid>,
    org_id: Option<Uuid>,
    user_id: Uuid,
) -> Result<(), ApiError> {
    match (owner_id, org_id) {
        (Some(owner_id), None) => {
            if owner_id != user_id {
                return Err(ApiError::Forbidden);
            }
            Ok(())
        }
        (None, Some(org_id)) => {
            require_org_read_access(pool, org_id, user_id).await?;
            Ok(())
        }
        _ => Err(ApiError::Internal),
    }
}
