use axum::Json;
use utoipa::{
    openapi::security::{HttpAuthScheme, HttpBuilder, SecurityScheme},
    Modify, OpenApi,
};

use crate::{auth, cocktails, collections, error::ErrorResponse, ingredients, orgs};

struct SecurityAddon;

impl Modify for SecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        if let Some(components) = openapi.components.as_mut() {
            components.add_security_scheme(
                "bearer_auth",
                SecurityScheme::Http(
                    HttpBuilder::new()
                        .scheme(HttpAuthScheme::Bearer)
                        .bearer_format("JWT")
                        .build(),
                ),
            );
        }
    }
}

#[derive(OpenApi)]
#[openapi(
    paths(
        auth::handlers::register,
        auth::handlers::login,
        auth::handlers::refresh,
        auth::handlers::logout,
        orgs::handlers::create_org,
        orgs::handlers::list_my_orgs,
        orgs::handlers::list_org_summary,
        orgs::handlers::get_org,
        orgs::handlers::update_org,
        orgs::handlers::delete_org,
        orgs::handlers::list_members,
        orgs::handlers::join_org,
        orgs::handlers::update_member_role,
        orgs::handlers::remove_member,
        orgs::handlers::list_collections,
        orgs::handlers::create_collection,
        orgs::handlers::create_invite,
        orgs::handlers::list_org_invites,
        orgs::handlers::list_my_invites,
        orgs::handlers::accept_invite,
        orgs::handlers::decline_invite,
        orgs::handlers::transfer_ownership,
        collections::handlers::get_collection,
        collections::handlers::update_collection,
        collections::handlers::delete_collection,
        cocktails::handlers::create_cocktail,
        cocktails::handlers::get_cocktail,
        cocktails::handlers::update_cocktail,
        cocktails::handlers::delete_cocktail,
        cocktails::handlers::search_cocktails,
        ingredients::handlers::list_ingredients,
    ),
    components(schemas(
        ErrorResponse,
        auth::handlers::RegisterRequest,
        auth::handlers::LoginRequest,
        auth::handlers::RefreshRequest,
        auth::handlers::LogoutRequest,
        auth::handlers::UserResponse,
        auth::handlers::AuthResponse,
        auth::handlers::TokenPair,
        orgs::handlers::CreateOrgRequest,
        orgs::handlers::UpdateOrgRequest,
        orgs::handlers::OrgResponse,
        orgs::handlers::OrgDetailResponse,
        orgs::handlers::OrgSummaryResponse,
        orgs::handlers::OrgMembershipResponse,
        orgs::handlers::JoinOrgRequest,
        orgs::handlers::OrgMemberResponse,
        orgs::handlers::MemberListItemResponse,
        orgs::handlers::UpdateMemberRoleRequest,
        orgs::handlers::CreateCollectionRequest,
        orgs::handlers::CollectionResponse,
        orgs::handlers::MenuListItemResponse,
        orgs::handlers::CreateInviteRequest,
        orgs::handlers::OrgInviteResponse,
        orgs::handlers::PendingInviteResponse,
        orgs::handlers::OrgPendingInviteResponse,
        orgs::handlers::TransferOwnershipRequest,
        cocktails::handlers::IngredientLineRequest,
        cocktails::handlers::IngredientLineResponse,
        cocktails::handlers::CreateCocktailRequest,
        cocktails::handlers::UpdateCocktailRequest,
        cocktails::handlers::CocktailResponse,
        cocktails::handlers::SearchResponse,
        ingredients::handlers::IngredientResponse,
    )),
    tags(
        (name = "auth", description = "Registration, login, token refresh/revocation"),
        (name = "orgs", description = "Orgs, membership, and org-scoped collections"),
        (name = "collections", description = "Standalone collection view/update/delete"),
        (name = "cocktails", description = "Cocktail CRUD and hierarchy-aware search"),
        (name = "ingredients", description = "Read-only ingredient catalog (admin/seeder-managed)"),
    ),
    modifiers(&SecurityAddon)
)]
pub struct ApiDoc;

pub async fn openapi_json() -> Json<utoipa::openapi::OpenApi> {
    Json(ApiDoc::openapi())
}
