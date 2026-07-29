pub mod handlers;

use axum::{routing::get, Router};

use crate::AppState;

pub fn router() -> Router<AppState> {
    Router::new().route("/", get(handlers::list_ingredients))
}
