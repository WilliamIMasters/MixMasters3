use axum::{extract::{Path, State}, http::StatusCode, Json};
use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

use crate::{authz, authz::Role, auth::jwt::JwtClaims, error::ApiError, AppState};

#[derive(Deserialize, Serialize, Validate, Clone)]
pub struct IngredientLineRequest {
    pub ingredient_id: Uuid,
    pub qty: Decimal,
    #[validate(length(min = 1, max = 32))]
    pub unit: String,
    pub order_index: i32,
    pub notes: Option<String>,
}

impl From<IngredientLineRequest> for db::cocktails::NewIngredientLine {
    fn from(l: IngredientLineRequest) -> Self {
        Self {
            ingredient_id: l.ingredient_id,
            qty: l.qty,
            unit: l.unit,
            order_index: l.order_index,
            notes: l.notes,
        }
    }
}

#[derive(Serialize)]
pub struct IngredientLineResponse {
    pub ingredient_id: Uuid,
    pub qty: Decimal,
    pub unit: String,
    pub order_index: i32,
    pub notes: Option<String>,
}

impl From<db::cocktails::CocktailIngredient> for IngredientLineResponse {
    fn from(i: db::cocktails::CocktailIngredient) -> Self {
        Self {
            ingredient_id: i.ingredient_id,
            qty: i.qty,
            unit: i.unit,
            order_index: i.order_index,
            notes: i.notes,
        }
    }
}

#[derive(Deserialize, Validate)]
pub struct CreateCocktailRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
    pub method: Option<String>,
    pub glassware: Option<String>,
    pub ice: Option<String>,
    pub garnish: Option<String>,
    pub prep_notes: Option<String>,
    #[serde(default)]
    pub tags: Vec<String>,
    /// Omit for a personal cocktail; set to create it under an org (requires
    /// supervisor+ in that org).
    pub org_id: Option<Uuid>,
    pub collection_id: Option<Uuid>,
    #[validate(length(min = 1))]
    pub ingredients: Vec<IngredientLineRequest>,
}

#[derive(Deserialize, Validate)]
pub struct UpdateCocktailRequest {
    #[validate(length(min = 1, max = 200))]
    pub name: String,
    pub description: Option<String>,
    pub method: Option<String>,
    pub glassware: Option<String>,
    pub ice: Option<String>,
    pub garnish: Option<String>,
    pub prep_notes: Option<String>,
    #[serde(default)]
    pub tags: Vec<String>,
    pub collection_id: Option<Uuid>,
    /// `None` leaves the existing ingredient list untouched; `Some` replaces
    /// it in full.
    pub ingredients: Option<Vec<IngredientLineRequest>>,
}

#[derive(Serialize)]
pub struct CocktailResponse {
    pub id: Uuid,
    pub name: String,
    pub description: Option<String>,
    pub method: Option<String>,
    pub glassware: Option<String>,
    pub ice: Option<String>,
    pub garnish: Option<String>,
    pub prep_notes: Option<String>,
    pub tags: Vec<String>,
    pub owner_id: Option<Uuid>,
    pub org_id: Option<Uuid>,
    pub collection_id: Option<Uuid>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
    pub ingredients: Vec<IngredientLineResponse>,
}

fn to_response(
    c: db::cocktails::Cocktail,
    ingredients: Vec<db::cocktails::CocktailIngredient>,
) -> CocktailResponse {
    CocktailResponse {
        id: c.id,
        name: c.name,
        description: c.description,
        method: c.method,
        glassware: c.glassware,
        ice: c.ice,
        garnish: c.garnish,
        prep_notes: c.prep_notes,
        tags: c.tags,
        owner_id: c.owner_id,
        org_id: c.org_id,
        collection_id: c.collection_id,
        created_at: c.created_at,
        updated_at: c.updated_at,
        ingredients: ingredients.into_iter().map(Into::into).collect(),
    }
}

/// Validates that `collection_id`, if present, belongs to `org_id` (or is
/// rejected outright for a personal cocktail, which has no org to scope a
/// collection to).
async fn validate_collection(
    state: &AppState,
    org_id: Option<Uuid>,
    collection_id: Option<Uuid>,
) -> Result<(), ApiError> {
    let Some(collection_id) = collection_id else {
        return Ok(());
    };
    let Some(org_id) = org_id else {
        return Err(ApiError::Validation(
            "personal cocktails cannot be assigned to a collection".into(),
        ));
    };
    let collection = db::collections::find_by_id(&state.db_pool, collection_id)
        .await?
        .ok_or_else(|| ApiError::Validation("unknown collection_id".into()))?;
    if collection.org_id != org_id {
        return Err(ApiError::Validation(
            "collection_id does not belong to this org".into(),
        ));
    }
    Ok(())
}

pub async fn create_cocktail(
    State(state): State<AppState>,
    claims: JwtClaims,
    Json(body): Json<CreateCocktailRequest>,
) -> Result<(StatusCode, Json<CocktailResponse>), ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;

    let owner_id = match body.org_id {
        Some(org_id) => {
            authz::require_org_write_role(&state.db_pool, org_id, claims.sub, Role::Supervisor).await?;
            None
        }
        None => Some(claims.sub),
    };
    validate_collection(&state, body.org_id, body.collection_id).await?;

    let fields = db::cocktails::CocktailFields {
        name: body.name,
        description: body.description,
        method: body.method,
        glassware: body.glassware,
        ice: body.ice,
        garnish: body.garnish,
        prep_notes: body.prep_notes,
        tags: body.tags,
        owner_id,
        org_id: body.org_id,
        collection_id: body.collection_id,
    };
    let ingredients: Vec<_> = body.ingredients.into_iter().map(Into::into).collect();

    let (cocktail, ingredient_rows) = db::cocktails::create(&state.db_pool, &fields, &ingredients).await?;
    Ok((
        StatusCode::CREATED,
        Json(to_response(cocktail, ingredient_rows)),
    ))
}

pub async fn get_cocktail(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<Json<CocktailResponse>, ApiError> {
    let cocktail = db::cocktails::find_by_id(&state.db_pool, id)
        .await?
        .ok_or(ApiError::NotFound)?;
    authz::authorize_cocktail_read(&state.db_pool, cocktail.owner_id, cocktail.org_id, claims.sub)
        .await?;

    let ingredients = db::cocktails::list_ingredients(&state.db_pool, id).await?;
    Ok(Json(to_response(cocktail, ingredients)))
}

pub async fn update_cocktail(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
    Json(body): Json<UpdateCocktailRequest>,
) -> Result<Json<CocktailResponse>, ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;

    let existing = db::cocktails::find_by_id(&state.db_pool, id)
        .await?
        .ok_or(ApiError::NotFound)?;
    authz::authorize_cocktail_write(
        &state.db_pool,
        existing.owner_id,
        existing.org_id,
        claims.sub,
        Role::Supervisor,
    )
    .await?;
    validate_collection(&state, existing.org_id, body.collection_id).await?;

    let fields = db::cocktails::CocktailFields {
        name: body.name,
        description: body.description,
        method: body.method,
        glassware: body.glassware,
        ice: body.ice,
        garnish: body.garnish,
        prep_notes: body.prep_notes,
        tags: body.tags,
        owner_id: existing.owner_id,
        org_id: existing.org_id,
        collection_id: body.collection_id,
    };
    let ingredients = body
        .ingredients
        .map(|lines| lines.into_iter().map(Into::into).collect::<Vec<_>>());

    let (cocktail, ingredient_rows) =
        db::cocktails::update(&state.db_pool, id, &fields, ingredients.as_deref()).await?;
    Ok(Json(to_response(cocktail, ingredient_rows)))
}

pub async fn delete_cocktail(
    State(state): State<AppState>,
    claims: JwtClaims,
    Path(id): Path<Uuid>,
) -> Result<StatusCode, ApiError> {
    let existing = db::cocktails::find_by_id(&state.db_pool, id)
        .await?
        .ok_or(ApiError::NotFound)?;
    authz::authorize_cocktail_write(
        &state.db_pool,
        existing.owner_id,
        existing.org_id,
        claims.sub,
        Role::Supervisor,
    )
    .await?;

    db::cocktails::delete(&state.db_pool, id).await?;
    Ok(StatusCode::NO_CONTENT)
}
