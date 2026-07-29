use axum::{
    extract::{Path, Query, State},
    http::StatusCode,
    Json,
};
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

use crate::{
    authz::{self, Role},
    auth::jwt::JwtClaims,
    error::ApiError,
    AppState,
};

#[derive(Deserialize)]
pub struct PaginationQuery {
    pub page: Option<i64>,
}

#[derive(Deserialize, Validate)]
pub struct CreateOrgRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Deserialize, Validate)]
pub struct UpdateOrgRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Serialize)]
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

#[derive(Deserialize)]
pub struct JoinOrgRequest {
    pub invite_code: String,
}

#[derive(Serialize)]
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

#[derive(Deserialize)]
pub struct UpdateMemberRoleRequest {
    pub role: String,
}

#[derive(Deserialize, Validate)]
pub struct CreateCollectionRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
}

#[derive(Serialize)]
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

pub async fn get_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
) -> Result<Json<OrgResponse>, ApiError> {
    let org = authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
    Ok(Json(org.into()))
}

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

pub async fn delete_org(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(org_id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;
    db::orgs::delete(&state.db_pool, org_id).await?;
    Ok(StatusCode::NO_CONTENT)
}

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

pub async fn remove_member(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path((org_id, user_id)): Path<(Uuid, Uuid)>,
) -> Result<StatusCode, ApiError> {
    authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Manager).await?;
    db::org_members::delete(&state.db_pool, org_id, user_id).await?;
    Ok(StatusCode::NO_CONTENT)
}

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
