pub mod handlers;

use axum::{routing::{get, post}, Router};

use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/", post(handlers::create_cocktail))
        .route(
            "/{id}",
            get(handlers::get_cocktail)
                .patch(handlers::update_cocktail)
                .delete(handlers::delete_cocktail),
        )
}
