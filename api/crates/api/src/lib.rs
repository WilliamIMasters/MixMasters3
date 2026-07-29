use axum::{routing::get, Router};
use std::sync::Arc;

pub mod auth;
pub mod error;

#[derive(Clone)]
pub struct AppState {
    pub db_pool: db::DbPool,
    pub redis: redis::aio::ConnectionManager,
    pub jwt_secret: Arc<str>,
}

pub fn app(state: AppState) -> Router {
    Router::new()
        .route("/healthz", get(healthz))
        .nest("/auth", auth::router())
        .with_state(state)
}

async fn healthz() -> &'static str {
    "ok"
}
