pub mod handlers;

use axum::{routing::get, Router};

use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new().route(
        "/{id}",
        get(handlers::get_collection)
            .patch(handlers::update_collection)
            .delete(handlers::delete_collection),
    )
}
