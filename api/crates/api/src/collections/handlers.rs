use axum::{extract::{Path, State}, http::StatusCode, Json};
use uuid::Uuid;
use validator::Validate;

use crate::{
    auth::jwt::JwtClaims,
    authz::{self, Role},
    error::ApiError,
    orgs::handlers::{CollectionResponse, CreateCollectionRequest},
    AppState,
};

pub async fn get_collection(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<Json<CollectionResponse>, ApiError> {
    let collection = db::collections::find_by_id(&state.db_pool, id)
        .await?
        .ok_or(ApiError::NotFound)?;
    authz::require_org_read_access(&state.db_pool, collection.org_id, claims.sub).await?;
    Ok(Json(collection.into()))
}

pub async fn update_collection(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
    Json(body): Json<CreateCollectionRequest>,
) -> Result<Json<CollectionResponse>, ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;

    let collection = db::collections::find_by_id(&state.db_pool, id)
        .await?
        .ok_or(ApiError::NotFound)?;
    authz::require_org_write_role(&state.db_pool, collection.org_id, claims.sub, Role::Supervisor)
        .await?;

    let updated = db::collections::update(&state.db_pool, id, &body.name, body.description.as_deref()).await?;
    Ok(Json(updated.into()))
}

pub async fn delete_collection(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {
    let collection = db::collections::find_by_id(&state.db_pool, id)
        .await?
        .ok_or(ApiError::NotFound)?;
    authz::require_org_write_role(&state.db_pool, collection.org_id, claims.sub, Role::Supervisor)
        .await?;

    db::collections::delete(&state.db_pool, id).await?;
    Ok(StatusCode::NO_CONTENT)
}
