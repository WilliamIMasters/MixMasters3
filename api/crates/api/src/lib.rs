use axum::{routing::get, Router};
use std::sync::Arc;
use tower_http::cors::CorsLayer;

pub mod auth;
pub mod authz;
pub mod cocktails;
pub mod collections;
pub mod error;
pub mod ingredients;
pub mod openapi;
pub mod orgs;

#[derive(Clone)]
pub struct AppState {
    pub db_pool: db::DbPool,
    pub redis: redis::aio::ConnectionManager,
    pub jwt_secret: Arc<str>,
}

pub fn app(state: AppState) -> Router {
    Router::new()
        .route("/healthz", get(healthz))
        .route("/openapi.json", get(openapi::openapi_json))
        .nest("/auth", auth::router())
        .nest("/orgs", orgs::router())
        .nest("/collections", collections::router())
        .nest("/cocktails", cocktails::router())
        .nest("/ingredients", ingredients::router())
        .layer(CorsLayer::permissive())
        .with_state(state)
}

async fn healthz() -> &'static str {
    "ok"
}
