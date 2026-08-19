use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use uuid::Uuid;
use validator::Validate;

use crate::{
    authz::{self, Role},
    auth::jwt::JwtClaims,
    error::{ApiError, ErrorResponse},
    AppState,
};

#[derive(Deserialize, IntoParams)]
pub struct PaginationQuery {
    pub page: Option<i64>,
}

#[derive(Deserialize, Validate, ToSchema)]
pub struct CreateOrgRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Deserialize, Validate, ToSchema)]
pub struct UpdateOrgRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Serialize, ToSchema)]
pub struct OrgResponse {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub invite_code: Option<String>,
    pub created_at: DateTime<Utc>,
    /// `None` only for the system org -- see `db::orgs::Org::owner_id`.
    pub owner_id: Option<Uuid>,
}

impl From<db::orgs::Org> for OrgResponse {
    fn from(o: db::orgs::Org) -> Self {
        Self {
            id: o.id,
            name: o.name,
            description: o.description,
            invite_code: o.invite_code,
            created_at: o.created_at,
            owner_id: o.owner_id,
        }
    }
}

/// `GET /orgs/{org_id}`'s response -- `OrgResponse` plus member/menu counts.
/// Kept separate from `OrgResponse` rather than adding the counts there
/// universally, so `create_org`/`update_org`/`delete_org` (which already have
/// an `Org` in hand) don't pay for an extra counts query they never use.
#[derive(Serialize, ToSchema)]
pub struct OrgDetailResponse {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub invite_code: Option<String>,
    pub created_at: DateTime<Utc>,
    pub owner_id: Option<Uuid>,
    pub member_count: i64,
    pub menu_count: i64,
    /// Org cocktails not on any menu -- the Menus tab renders its
    /// "Unsorted" virtual entry only when this is nonzero.
    pub unassigned_cocktail_count: i64,
}

impl OrgDetailResponse {
    fn from_org_and_counts(o: db::orgs::Org, counts: db::orgs::OrgCounts) -> Self {
        Self {
            id: o.id,
            name: o.name,
            description: o.description,
            invite_code: o.invite_code,
            created_at: o.created_at,
            owner_id: o.owner_id,
            member_count: counts.member_count,
            menu_count: counts.menu_count,
            unassigned_cocktail_count: counts.unassigned_cocktail_count,
        }
    }
}

#[derive(Serialize, ToSchema)]
pub struct OrgSummaryResponse {
    pub org_id: Uuid,
    pub org_name: String,
    pub role: String,
    pub member_count: i64,
    pub menu_count: i64,
}

impl From<db::orgs::OrgSummary> for OrgSummaryResponse {
    fn from(s: db::orgs::OrgSummary) -> Self {
        Self {
            org_id: s.org_id,
            org_name: s.org_name,
            role: s.role,
            member_count: s.member_count,
            menu_count: s.menu_count,
        }
    }
}

#[derive(Deserialize, ToSchema)]
pub struct JoinOrgRequest {
    pub invite_code: String,
}

#[derive(Serialize, ToSchema)]
pub struct OrgMemberResponse {
    pub user_id: Uuid,
    pub role: String,
    pub joined_at: DateTime<Utc>,
}

impl From<db::org_members::OrgMember> for OrgMemberResponse {
    fn from(m: db::org_members::OrgMember) -> Self {
        Self {
            user_id: m.user_id,
            role: m.role,
            joined_at: m.joined_at,
        }
    }
}

/// `GET /orgs/{org_id}/members`'s response -- `OrgMemberResponse` plus a
/// username. Kept separate from `OrgMemberResponse` rather than adding the
/// username there universally, same reasoning as `OrgDetailResponse` vs
/// `OrgResponse` and `MenuListItemResponse` vs `CollectionResponse`:
/// `join_org`/`update_member_role`/`accept_invite` already have an
/// `OrgMember` in hand and don't need the extra query.
#[derive(Serialize, ToSchema)]
pub struct MemberListItemResponse {
    pub user_id: Uuid,
    pub username: String,
    pub role: String,
    pub joined_at: DateTime<Utc>,
}

impl From<db::org_members::MemberWithUsername> for MemberListItemResponse {
    fn from(m: db::org_members::MemberWithUsername) -> Self {
        Self {
            user_id: m.user_id,
            username: m.username,
            role: m.role,
            joined_at: m.joined_at,
        }
    }
}

#[derive(Serialize, ToSchema)]
pub struct OrgMembershipResponse {
    pub org_id: Uuid,
    pub org_name: String,
    pub role: String,
}

impl From<db::org_members::MembershipWithOrg> for OrgMembershipResponse {
    fn from(m: db::org_members::MembershipWithOrg) -> Self {
        Self {
            org_id: m.org_id,
            org_name: m.org_name,
            role: m.role,
        }
    }
}

#[derive(Deserialize, ToSchema)]
pub struct UpdateMemberRoleRequest {
    pub role: String,
}

#[derive(Deserialize, Validate, ToSchema)]
pub struct CreateCollectionRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Serialize, ToSchema)]
pub struct CollectionResponse {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub org_id: Uuid,
    pub created_at: DateTime<Utc>,
}

impl From<db::collections::Collection> for CollectionResponse {
    fn from(c: db::collections::Collection) -> Self {
        Self {
            id: c.id,
            name: c.name,
            description: c.description,
            org_id: c.org_id,
            created_at: c.created_at,
        }
    }
}

/// `GET /orgs/{org_id}/collections`'s response -- `CollectionResponse` plus
/// a cocktail count. Kept separate from `CollectionResponse` rather than
/// adding the count there universally, same reasoning as `OrgDetailResponse`
/// vs `OrgResponse`: `get_collection`/`update_collection`/`delete_collection`
/// (standalone `collections::handlers`) have a plain `Collection` in hand and
/// don't need the extra query.
#[derive(Serialize, ToSchema)]
pub struct MenuListItemResponse {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub org_id: Uuid,
    pub created_at: DateTime<Utc>,
    pub cocktail_count: i64,
}

impl From<db::collections::CollectionWithCount> for MenuListItemResponse {
    fn from(c: db::collections::CollectionWithCount) -> Self {
        Self {
            id: c.id,
            name: c.name,
            description: c.description,
            org_id: c.org_id,
            created_at: c.created_at,
            cocktail_count: c.cocktail_count,
        }
    }
}

#[derive(Deserialize, Validate, ToSchema)]
pub struct CreateInviteRequest {
    #[validate(length(min = 1, max = 320))]
    pub email: String,
}

#[derive(Serialize, ToSchema)]
pub struct OrgInviteResponse {
    pub id: Uuid,
    pub org_id: Uuid,
    pub invited_user_id: Uuid,
    pub invited_by: Uuid,
    pub status: String,
    pub created_at: DateTime<Utc>,
}

impl From<db::org_invites::OrgInvite> for OrgInviteResponse {
    fn from(i: db::org_invites::OrgInvite) -> Self {
        Self {
            id: i.id,
            org_id: i.org_id,
            invited_user_id: i.invited_user_id,
            invited_by: i.invited_by,
            status: i.status,
            created_at: i.created_at,
        }
    }
}

#[derive(Serialize, ToSchema)]
pub struct PendingInviteResponse {
    pub id: Uuid,
    pub org_id: Uuid,
    pub org_name: String,
    pub invited_by_username: String,
    pub created_at: DateTime<Utc>,
}

impl From<db::org_invites::PendingInviteWithOrg> for PendingInviteResponse {
    fn from(i: db::org_invites::PendingInviteWithOrg) -> Self {
        Self {
            id: i.id,
            org_id: i.org_id,
            org_name: i.org_name,
            invited_by_username: i.invited_by_username,
            created_at: i.created_at,
        }
    }
}

#[derive(Deserialize, ToSchema)]
pub struct TransferOwnershipRequest {
    pub new_owner_user_id: Uuid,
}

#[derive(Serialize, ToSchema)]
pub struct OrgPendingInviteResponse {
    pub id: Uuid,
    pub invited_user_id: Uuid,
    pub invited_username: String,
    pub created_at: DateTime<Utc>,
}

impl From<db::org_invites::PendingInviteWithInvitee> for OrgPendingInviteResponse {
    fn from(i: db::org_invites::PendingInviteWithInvitee) -> Self {
        Self {
            id: i.id,
            invited_user_id: i.invited_user_id,
            invited_username: i.invited_username,
            created_at: i.created_at,
        }
    }
}

#[utoipa::path(
    post,
    path = "/orgs",
    tag = "orgs",
    request_body = CreateOrgRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 201, description = "Org created, caller becomes manager", body = OrgResponse),
        (status = 400, description = "Validation error", body = ErrorResponse),
    )
)]
pub async fn create_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Json(body): Json<CreateOrgRequest>,
) -> Result<(StatusCode, Json<OrgResponse>), ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;

    let org = db::orgs::create(
        &state.db_pool,
        &body.name,
        body.description.as_deref(),
        claims.sub,
    )
    .await?;
    db::org_members::create(&state.db_pool, org.id, claims.sub, Role::Manager.as_str()).await?;

    Ok((StatusCode::CREATED, Json(org.into())))
}

#[utoipa::path(
    get,
    path = "/orgs/mine",
    tag = "orgs",
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Every org the caller belongs to, with their role in each", body = [OrgMembershipResponse]),
    )
)]
pub async fn list_my_orgs(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<Vec<OrgMembershipResponse>>, ApiError> {
    let memberships = db::org_members::list_orgs_for_user(&state.db_pool, claims.sub).await?;
    Ok(Json(memberships.into_iter().map(Into::into).collect()))
}

#[utoipa::path(
    get,
    path = "/orgs/summary",
    tag = "orgs",
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Every org the caller belongs to, with role and member/menu counts -- powers the Orgs List screen", body = [OrgSummaryResponse]),
    )
)]
pub async fn list_org_summary(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<Vec<OrgSummaryResponse>>, ApiError> {
    let summaries = db::orgs::list_summary_for_user(&state.db_pool, claims.sub).await?;
    Ok(Json(summaries.into_iter().map(Into::into).collect()))
}

#[utoipa::path(
    get,
    path = "/orgs/{org_id}",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Org details, including member/menu counts", body = OrgDetailResponse),
        (status = 403, description = "Not a member", body = ErrorResponse),
        (status = 404, description = "Org not found", body = ErrorResponse),
    )
)]
pub async fn get_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
) -> Result<Json<OrgDetailResponse>, ApiError> {
    let org = authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    let counts = db::orgs::counts(&state.db_pool, org_id).await?;
    Ok(Json(OrgDetailResponse::from_org_and_counts(org, counts)))
}

#[utoipa::path(
    patch,
    path = "/orgs/{org_id}",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    request_body = UpdateOrgRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Org updated", body = OrgResponse),
        (status = 400, description = "Validation error", body = ErrorResponse),
        (status = 403, description = "Not a manager, or the system org", body = ErrorResponse),
        (status = 404, description = "Org not found", body = ErrorResponse),
    )
)]
pub async fn update_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Json(body): Json<UpdateOrgRequest>,
) -> Result<Json<OrgResponse>, ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;

    let org = db::orgs::update(&state.db_pool, org_id, &body.name, body.description.as_deref()).await?;
    Ok(Json(org.into()))
}

#[utoipa::path(
    delete,
    path = "/orgs/{org_id}",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 204, description = "Org deleted"),
        (status = 403, description = "Not a manager, or the system org", body = ErrorResponse),
        (status = 404, description = "Org not found", body = ErrorResponse),
    )
)]
pub async fn delete_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;
    db::orgs::delete(&state.db_pool, org_id).await?;
    Ok(StatusCode::NO_CONTENT)
}

#[utoipa::path(
    get,
    path = "/orgs/{org_id}/members",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id"), PaginationQuery),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Members, any role may view", body = [MemberListItemResponse]),
        (status = 403, description = "Not a member", body = ErrorResponse),
    )
)]
pub async fn list_members(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Query(pagination): Query<PaginationQuery>,
) -> Result<Json<Vec<MemberListItemResponse>>, ApiError> {
    authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    let members =
        db::org_members::list_by_org_with_username(&state.db_pool, org_id, pagination.page.unwrap_or(1)).await?;
    Ok(Json(members.into_iter().map(Into::into).collect()))
}

#[utoipa::path(
    post,
    path = "/orgs/join",
    tag = "orgs",
    request_body = JoinOrgRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 201, description = "Joined as bartender", body = OrgMemberResponse),
        (status = 404, description = "Invalid invite code", body = ErrorResponse),
    )
)]
pub async fn join_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Json(body): Json<JoinOrgRequest>,
) -> Result<(StatusCode, Json<OrgMemberResponse>), ApiError> {
    let org = db::orgs::find_by_invite_code(&state.db_pool, &body.invite_code)
        .await?
        .ok_or(ApiError::NotFound)?;
    // A system org's `invite_code` is always NULL, so it can never match here,
    // but the check is kept explicit as defense in depth.
    authz::ensure_not_system_org(&org)?;

    let member = db::org_members::create(&state.db_pool, org.id, claims.sub, Role::Bartender.as_str()).await?;
    Ok((StatusCode::CREATED, Json(member.into())))
}

#[utoipa::path(
    patch,
    path = "/orgs/{org_id}/members/{user_id}",
    tag = "orgs",
    params(
        ("org_id" = Uuid, Path, description = "Org id"),
        ("user_id" = Uuid, Path, description = "Member's user id"),
    ),
    request_body = UpdateMemberRoleRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Role updated", body = OrgMemberResponse),
        (status = 400, description = "Invalid role", body = ErrorResponse),
        (status = 403, description = "Not a manager, the system org, or the target is the org's owner", body = ErrorResponse),
        (status = 404, description = "Member not found", body = ErrorResponse),
    )
)]
pub async fn update_member_role(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path((org_id, user_id)): Path<(Uuid, Uuid)>,
    Json(body): Json<UpdateMemberRoleRequest>,
) -> Result<Json<OrgMemberResponse>, ApiError> {
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;
    authz::ensure_target_not_owner(&state.db_pool, org_id, user_id).await?;
    let role = Role::parse(&body.role).ok_or_else(|| ApiError::Validation("invalid role".into()))?;

    let member = db::org_members::update_role(&state.db_pool, org_id, user_id, role.as_str()).await?;
    Ok(Json(member.into()))
}

#[utoipa::path(
    delete,
    path = "/orgs/{org_id}/members/{user_id}",
    tag = "orgs",
    params(
        ("org_id" = Uuid, Path, description = "Org id"),
        ("user_id" = Uuid, Path, description = "Member's user id"),
    ),
    security(("bearer_auth" = [])),
    responses(
        (status = 204, description = "Member removed"),
        (status = 403, description = "Not a manager, the system org, or the target is the org's owner", body = ErrorResponse),
        (status = 404, description = "Member not found", body = ErrorResponse),
    )
)]
pub async fn remove_member(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path((org_id, user_id)): Path<(Uuid, Uuid)>,
) -> Result<StatusCode, ApiError> {
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;
    authz::ensure_target_not_owner(&state.db_pool, org_id, user_id).await?;
    db::org_members::delete(&state.db_pool, org_id, user_id).await?;
    Ok(StatusCode::NO_CONTENT)
}

#[utoipa::path(
    get,
    path = "/orgs/{org_id}/collections",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id"), PaginationQuery),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Collections, any role may view", body = [MenuListItemResponse]),
        (status = 403, description = "Not a member", body = ErrorResponse),
    )
)]
pub async fn list_collections(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Query(pagination): Query<PaginationQuery>,
) -> Result<Json<Vec<MenuListItemResponse>>, ApiError> {
    authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    let collections =
        db::collections::list_by_org_with_counts(&state.db_pool, org_id, pagination.page.unwrap_or(1)).await?;
    Ok(Json(collections.into_iter().map(Into::into).collect()))
}

#[utoipa::path(
    post,
    path = "/orgs/{org_id}/collections",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    request_body = CreateCollectionRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 201, description = "Collection created", body = CollectionResponse),
        (status = 400, description = "Validation error", body = ErrorResponse),
        (status = 403, description = "Not supervisor+, or the system org", body = ErrorResponse),
    )
)]
pub async fn create_collection(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Json(body): Json<CreateCollectionRequest>,
) -> Result<(StatusCode, Json<CollectionResponse>), ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Supervisor).await?;

    let collection = db::collections::create(
        &state.db_pool,
        org_id,
        &body.name,
        body.description.as_deref(),
        claims.sub,
    )
    .await?;
    Ok((StatusCode::CREATED, Json(collection.into())))
}

#[utoipa::path(
    post,
    path = "/orgs/{org_id}/invites",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    request_body = CreateInviteRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 201, description = "Invite created", body = OrgInviteResponse),
        (status = 400, description = "Validation error", body = ErrorResponse),
        (status = 403, description = "Not a manager, or the system org", body = ErrorResponse),
        (status = 404, description = "No user with that email", body = ErrorResponse),
        (status = 409, description = "Already a member, or already has a pending invite", body = ErrorResponse),
    )
)]
pub async fn create_invite(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Json(body): Json<CreateInviteRequest>,
) -> Result<(StatusCode, Json<OrgInviteResponse>), ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;

    let invited_user = db::users::find_by_email(&state.db_pool, &body.email)
        .await?
        .ok_or(ApiError::NotFound)?;

    if db::org_members::find(&state.db_pool, org_id, invited_user.id)
        .await?
        .is_some()
    {
        return Err(ApiError::Conflict(
            "user is already a member of this org".into(),
        ));
    }

    let invite = db::org_invites::create(&state.db_pool, org_id, invited_user.id, claims.sub).await?;
    Ok((StatusCode::CREATED, Json(invite.into())))
}

#[utoipa::path(
    get,
    path = "/orgs/{org_id}/invites",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id"), PaginationQuery),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Pending invites for this org -- the Members tab's \"Pending\" rows, any role may view", body = [OrgPendingInviteResponse]),
        (status = 403, description = "Not a member", body = ErrorResponse),
    )
)]
pub async fn list_org_invites(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Query(pagination): Query<PaginationQuery>,
) -> Result<Json<Vec<OrgPendingInviteResponse>>, ApiError> {
    authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    let invites =
        db::org_invites::list_pending_for_org(&state.db_pool, org_id, pagination.page.unwrap_or(1)).await?;
    Ok(Json(invites.into_iter().map(Into::into).collect()))
}

#[utoipa::path(
    get,
    path = "/orgs/invites/mine",
    tag = "orgs",
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Pending invites addressed to the caller, across every org", body = [PendingInviteResponse]),
    )
)]
pub async fn list_my_invites(
    State(state): State<AppState>,
    claims: JwtClaims,
) -> Result<Json<Vec<PendingInviteResponse>>, ApiError> {
    let invites = db::org_invites::list_pending_for_user(&state.db_pool, claims.sub).await?;
    Ok(Json(invites.into_iter().map(Into::into).collect()))
}

#[utoipa::path(
    post,
    path = "/orgs/invites/{invite_id}/accept",
    tag = "orgs",
    params(("invite_id" = Uuid, Path, description = "Invite id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Invite accepted, caller added as bartender", body = OrgMemberResponse),
        (status = 403, description = "Caller is not the invited user", body = ErrorResponse),
        (status = 404, description = "Invite not found", body = ErrorResponse),
        (status = 409, description = "Invite already actioned, or caller is already a member", body = ErrorResponse),
    )
)]
pub async fn accept_invite(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(invite_id): Path<Uuid>,
) -> Result<Json<OrgMemberResponse>, ApiError> {
    let invite = db::org_invites::find_by_id(&state.db_pool, invite_id)
        .await?
        .ok_or(ApiError::NotFound)?;
    if invite.invited_user_id != claims.sub {
        return Err(ApiError::Forbidden);
    }
    let member = db::org_invites::accept(&state.db_pool, invite_id).await?;
    Ok(Json(member.into()))
}

#[utoipa::path(
    post,
    path = "/orgs/invites/{invite_id}/decline",
    tag = "orgs",
    params(("invite_id" = Uuid, Path, description = "Invite id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Invite declined", body = OrgInviteResponse),
        (status = 403, description = "Caller is not the invited user", body = ErrorResponse),
        (status = 404, description = "Invite not found", body = ErrorResponse),
        (status = 409, description = "Invite already actioned", body = ErrorResponse),
    )
)]
pub async fn decline_invite(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(invite_id): Path<Uuid>,
) -> Result<Json<OrgInviteResponse>, ApiError> {
    let invite = db::org_invites::find_by_id(&state.db_pool, invite_id)
        .await?
        .ok_or(ApiError::NotFound)?;
    if invite.invited_user_id != claims.sub {
        return Err(ApiError::Forbidden);
    }
    let declined = db::org_invites::decline(&state.db_pool, invite_id).await?;
    Ok(Json(declined.into()))
}

#[utoipa::path(
    post,
    path = "/orgs/{org_id}/transfer-ownership",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    request_body = TransferOwnershipRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Ownership transferred, target promoted to manager if needed", body = OrgDetailResponse),
        (status = 403, description = "Caller is not the org's owner, or the system org", body = ErrorResponse),
        (status = 404, description = "Target is not a member of this org", body = ErrorResponse),
    )
)]
pub async fn transfer_ownership(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Json(body): Json<TransferOwnershipRequest>,
) -> Result<Json<OrgDetailResponse>, ApiError> {
    authz::require_org_owner(&state.db_pool, org_id, claims.sub).await?;
    let org = db::orgs::transfer_ownership_with_promotion(&state.db_pool, org_id, body.new_owner_user_id)
        .await?;
    let counts = db::orgs::counts(&state.db_pool, org_id).await?;
    Ok(Json(OrgDetailResponse::from_org_and_counts(org, counts)))
}
