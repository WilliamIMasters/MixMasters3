use axum::{extract::State, Json};
use serde::Serialize;
use utoipa::ToSchema;
use uuid::Uuid;

use crate::{auth::jwt::JwtClaims, error::ApiError, AppState};

#[derive(Serialize, ToSchema)]
pub struct IngredientResponse {
    pub id: Uuid,
    pub name: String,
    pub parent_id: Option<Uuid>,
    pub category: String,
    pub description: Option<String>,
}

impl From<db::ingredients::Ingredient> for IngredientResponse {
    fn from(i: db::ingredients::Ingredient) -> Self {
        Self {
            id: i.id,
            name: i.name,
            parent_id: i.parent_id,
            category: i.category,
            description: i.description,
        }
    }
}

#[utoipa::path(
    get,
    path = "/ingredients",
    tag = "ingredients",
    security(("bearer_auth" = [])),
    responses(
        (status = 200, description = "Full flat ingredient catalog, admin/seeder-managed", body = [IngredientResponse]),
    )
)]
pub async fn list_ingredients(
    State(state): State<AppState>,
    _claims: JwtClaims,
) -> Result<Json<Vec<IngredientResponse>>, ApiError> {
    let rows = db::ingredients::list_all(&state.db_pool).await?;
    Ok(Json(rows.into_iter().map(Into::into).collect()))
}
