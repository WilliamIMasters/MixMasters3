pub mod handlers;

use axum::{
    routing::{get, patch, post},
    Router,
};

use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", post(handlers::create_org))
        .route("/mine", get(handlers::list_my_orgs))
        .route("/join", post(handlers::join_org))
        .route(
            "/{org_id}",
            get(handlers::get_org)
                .patch(handlers::update_org)
                .delete(handlers::delete_org),
        )
        .route("/{org_id}/members", get(handlers::list_members))
        .route(
            "/{org_id}/members/{user_id}",
            patch(handlers::update_member_role).delete(handlers::remove_member),
        )
        .route(
            "/{org_id}/collections",
            get(handlers::list_collections).post(handlers::create_collection),
        )
}
