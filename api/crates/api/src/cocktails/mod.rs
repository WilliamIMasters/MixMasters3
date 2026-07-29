pub mod handlers;

use axum::{routing::get, Router};

use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new()
        .route(
            "/",
            get(handlers::search_cocktails).post(handlers::create_cocktail),
        )
        .route(
            "/{id}",
            get(handlers::get_cocktail)
                .patch(handlers::update_cocktail)
                .delete(handlers::delete_cocktail),
        )
}
