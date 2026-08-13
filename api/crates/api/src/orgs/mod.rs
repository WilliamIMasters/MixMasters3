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
        .route("/summary", get(handlers::list_org_summary))
        .route("/join", post(handlers::join_org))
        // Registered before "/{org_id}" so the literal "/invites/..." segment
        // is matched instead of being captured as an org_id -- axum's
        // matchit-based router prefers static segments over params regardless
        // of registration order, but keeping literal routes grouped together
        // here documents the intent (see B3's route-ordering note).
        .route("/invites/mine", get(handlers::list_my_invites))
        .route("/invites/{invite_id}/accept", post(handlers::accept_invite))
        .route("/invites/{invite_id}/decline", post(handlers::decline_invite))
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
        .route(
            "/{org_id}/invites",
            get(handlers::list_org_invites).post(handlers::create_invite),
        )
        .route(
            "/{org_id}/transfer-ownership",
            post(handlers::transfer_ownership),
        )
}
