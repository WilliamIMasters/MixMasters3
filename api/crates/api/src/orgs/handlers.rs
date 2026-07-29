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
}

impl From<db::orgs::Org> for OrgResponse {
    fn from(o: db::orgs::Org) -> Self {
        Self {
            id: o.id,
            name: o.name,
            description: o.description,
            invite_code: o.invite_code,
            created_at: o.created_at,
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
    path = "/orgs/{org_id}",
    tag = "orgs",
    params(("org_id" = Uuid, Path, description = "Org id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Org details", body = OrgResponse),
        (status = 403, description = "Not a member", body = ErrorResponse),
        (status = 404, description = "Org not found", body = ErrorResponse),
    )
)]
pub async fn get_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
) -> Result<Json<OrgResponse>, ApiError> {
    let org = authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    Ok(Json(org.into()))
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
        (status = 200, description = "Members, any role may view", body = [OrgMemberResponse]),
        (status = 403, description = "Not a member", body = ErrorResponse),
    )
)]
pub async fn list_members(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Query(pagination): Query<PaginationQuery>,
) -> Result<Json<Vec<OrgMemberResponse>>, ApiError> {
    authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    let members = db::org_members::list_by_org(&state.db_pool, org_id, pagination.page.unwrap_or(1)).await?;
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
        (status = 403, description = "Not a manager, or the system org", body = ErrorResponse),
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
        (status = 403, description = "Not a manager, or the system org", body = ErrorResponse),
        (status = 404, description = "Member not found", body = ErrorResponse),
    )
)]
pub async fn remove_member(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path((org_id, user_id)): Path<(Uuid, Uuid)>,
) -> Result<StatusCode, ApiError> {
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;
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
        (status = 200, description = "Collections, any role may view", body = [CollectionResponse]),
        (status = 403, description = "Not a member", body = ErrorResponse),
    )
)]
pub async fn list_collections(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
    Query(pagination): Query<PaginationQuery>,
) -> Result<Json<Vec<CollectionResponse>>, ApiError> {
    authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    let collections =
        db::collections::list_by_org(&state.db_pool, org_id, pagination.page.unwrap_or(1)).await?;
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
