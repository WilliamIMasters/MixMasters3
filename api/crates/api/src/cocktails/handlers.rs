use std::collections::HashSet;

use axum::{extract::{Path, Query, State}, http::StatusCode, Json};
use chrono::{DateTime, Utc};
use rust_decimal::Decimal;
use serde::{Deserialize, Serialize};
use utoipa::{IntoParams, ToSchema};
use uuid::Uuid;
use validator::Validate;

use crate::{
    authz, authz::Role, auth::jwt::JwtClaims,
    error::{ApiError, ErrorResponse},
    AppState,
};

#[derive(Deserialize, Serialize, Validate, Clone, ToSchema)]
pub struct IngredientLineRequest {
    pub ingredient_id: Uuid,
    #[schema(value_type = String)]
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

#[derive(Serialize, ToSchema)]
pub struct IngredientLineResponse {
    pub ingredient_id: Uuid,
    #[schema(value_type = String)]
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

#[derive(Deserialize, Validate, ToSchema)]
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

#[derive(Deserialize, Validate, ToSchema)]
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

#[derive(Serialize, ToSchema)]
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
    pub is_classic: bool,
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
        is_classic: c.is_classic,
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

#[utoipa::path(
    post,
    path = "/cocktails",
    tag = "cocktails",
    request_body = CreateCocktailRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 201, description = "Cocktail created (personal if org_id omitted)", body = CocktailResponse),
        (status = 400, description = "Validation error", body = ErrorResponse),
        (status = 403, description = "Not supervisor+ in org_id, or the system org", body = ErrorResponse),
    )
)]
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

#[utoipa::path(
    get,
    path = "/cocktails/{id}",
    tag = "cocktails",
    params(("id" = Uuid, Path, description = "Cocktail id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Cocktail details, incl. ingredients", body = CocktailResponse),
        (status = 403, description = "Not the owner or an org member", body = ErrorResponse),
        (status = 404, description = "Cocktail not found", body = ErrorResponse),
    )
)]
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

#[utoipa::path(
    patch,
    path = "/cocktails/{id}",
    tag = "cocktails",
    params(("id" = Uuid, Path, description = "Cocktail id")),
    request_body = UpdateCocktailRequest,
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Cocktail updated (ingredients replaced if provided)", body = CocktailResponse),
        (status = 400, description = "Validation error", body = ErrorResponse),
        (status = 403, description = "Not the owner or supervisor+, or the system org", body = ErrorResponse),
        (status = 404, description = "Cocktail not found", body = ErrorResponse),
    )
)]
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

#[derive(Deserialize, IntoParams)]
pub struct SearchQuery {
    pub scope: String,
    pub org_id: Option<Uuid>,
    pub name: Option<String>,
    pub glassware: Option<String>,
    pub method: Option<String>,
    pub tag: Option<String>,
    pub collection_id: Option<Uuid>,
    /// The "Unsorted" virtual menu -- only org cocktails with no
    /// `collection_id` at all. Mutually exclusive with `collection_id` in
    /// practice (the frontend only ever sends one), not enforced server-side
    /// since sending both is simply redundant, not contradictory to answer.
    pub unassigned_only: Option<bool>,
    pub ingredient: Option<Uuid>,
    pub must_include: Option<String>,
    pub can_include: Option<String>,
    pub page: Option<i64>,
}

#[derive(Serialize, ToSchema)]
pub struct SearchResponse {
    pub items: Vec<CocktailResponse>,
    pub page: i64,
}

/// Comma-separated `?must_include=id1,id2` / `?can_include=id1,id2` -- axum's
/// `Query` extractor can't deserialize `Vec<Uuid>` from either repeated keys
/// or a comma-joined string without a custom deserializer, so this is parsed
/// by hand instead.
fn parse_uuid_list(raw: &Option<String>) -> Result<Option<Vec<Uuid>>, ApiError> {
    match raw {
        None => Ok(None),
        Some(s) if s.trim().is_empty() => Ok(None),
        Some(s) => {
            let ids = s
                .split(',')
                .map(|part| part.trim().parse::<Uuid>())
                .collect::<Result<Vec<_>, _>>()
                .map_err(|_| ApiError::Validation("invalid uuid in list".into()))?;
            Ok(Some(ids))
        }
    }
}

#[utoipa::path(
    get,
    path = "/cocktails",
    tag = "cocktails",
    params(SearchQuery),
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Paginated, hierarchy-aware search results", body = SearchResponse),
        (status = 400, description = "Invalid scope or filter", body = ErrorResponse),
        (status = 403, description = "Not a member of org_id, or org_id is the system org", body = ErrorResponse),
    )
)]
pub async fn search_cocktails(
    State(state): State<AppState>,
    claims: JwtClaims,
    Query(query): Query<SearchQuery>,
) -> Result<Json<SearchResponse>, ApiError> {
    let page = query.page.unwrap_or(1);
    let mut redis = state.redis.clone();

    let scope = match query.scope.as_str() {
        "mine" => db::cocktails::SearchScope::Mine { owner_id: claims.sub },
        "org" => {
            let org_id = query
                .org_id
                .ok_or_else(|| ApiError::Validation("org_id is required for scope=org".into()))?;
            let org = db::orgs::find_by_id(&state.db_pool, org_id)
                .await?
                .ok_or(ApiError::NotFound)?;
            // Org Specs explicitly excludes the system org (product-requirements.md) --
            // distinct from require_org_read_access's "system org always readable"
            // rule, which is still correct for the single-cocktail GET endpoint.
            if org.is_system() {
                return Err(ApiError::Forbidden);
            }
            authz::require_org_read_access(&state.db_pool, org_id, claims.sub).await?;
            db::cocktails::SearchScope::Org { org_id }
        }
        "all" => {
            let mut org_ids = db::org_members::list_org_ids_for_user(&state.db_pool, claims.sub).await?;
            org_ids.push(db::seed_constants::MIX_MASTERS_CLASSICS_ORG_ID);
            db::cocktails::SearchScope::All {
                owner_id: claims.sub,
                org_ids,
            }
        }
        _ => return Err(ApiError::Validation("scope must be one of: mine, org, all".into())),
    };

    let ingredient_ids = match query.ingredient {
        Some(id) => Some(db::ingredients::resolve_descendants(&state.db_pool, &mut redis, id).await?),
        None => None,
    };

    let must_include_cocktail_ids = match parse_uuid_list(&query.must_include)? {
        Some(ids) if !ids.is_empty() => {
            let mut intersected: Option<HashSet<Uuid>> = None;
            for ingredient_id in ids {
                let descendants =
                    db::ingredients::resolve_descendants(&state.db_pool, &mut redis, ingredient_id).await?;
                let matching: HashSet<Uuid> = db::cocktails::ids_with_ingredient_in(&state.db_pool, &descendants)
                    .await?
                    .into_iter()
                    .collect();
                intersected = Some(match intersected {
                    None => matching,
                    Some(existing) => existing.intersection(&matching).copied().collect(),
                });
            }
            Some(intersected.unwrap_or_default().into_iter().collect::<Vec<_>>())
        }
        _ => None,
    };

    let can_include_ids = match parse_uuid_list(&query.can_include)? {
        Some(ids) if !ids.is_empty() => {
            let mut union: HashSet<Uuid> = HashSet::new();
            for ingredient_id in ids {
                let descendants =
                    db::ingredients::resolve_descendants(&state.db_pool, &mut redis, ingredient_id).await?;
                union.extend(descendants);
            }
            Some(union.into_iter().collect::<Vec<_>>())
        }
        _ => None,
    };

    let filters = db::cocktails::SearchFilters {
        name: query.name,
        glassware: query.glassware,
        method: query.method,
        tag: query.tag,
        collection_id: query.collection_id,
        unassigned_only: query.unassigned_only.unwrap_or(false),
        ingredient_ids,
        must_include_cocktail_ids,
        can_include_ids,
    };

    let cocktails = db::cocktails::search(&state.db_pool, scope, &filters, page).await?;

    let mut items = Vec::with_capacity(cocktails.len());
    for cocktail in cocktails {
        let ingredients = db::cocktails::list_ingredients(&state.db_pool, cocktail.id).await?;
        items.push(to_response(cocktail, ingredients));
    }

    Ok(Json(SearchResponse { items, page }))
}

#[utoipa::path(
    delete,
    path = "/cocktails/{id}",
    tag = "cocktails",
    params(("id" = Uuid, Path, description = "Cocktail id")),
    security(("bearer_auth" = [])),
    responses(
        (status = 204, description = "Cocktail deleted"),
        (status = 403, description = "Not the owner or supervisor+, or the system org", body = ErrorResponse),
        (status = 404, description = "Cocktail not found", body = ErrorResponse),
    )
)]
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
