use axum::{routing::get, Router};
use std::net::SocketAddr;
use tracing_subscriber::EnvFilter;

#[derive(Clone)]
struct AppState {
    #[allow(dead_code)] // wired up for real use starting milestone 1
    db_pool: db::DbPool,
    #[allow(dead_code)]
    redis_client: redis::Client,
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    dotenvy::dotenv().ok();
    tracing_subscriber::fmt()
        .with_env_filter(EnvFilter::try_from_default_env().unwrap_or_else(|_| EnvFilter::new("info")))
        .init();

    let database_url = std::env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let redis_url = std::env::var("REDIS_URL").expect("REDIS_URL must be set");
    let _jwt_secret = std::env::var("JWT_SECRET").expect("JWT_SECRET must be set");

    let db_pool = db::connect(&database_url).await?;
    let redis_client = db::connect_redis(&redis_url)?;

    let app = Router::new()
        .route("/healthz", get(healthz))
        .with_state(AppState { db_pool, redis_client });

    let addr = SocketAddr::from(([0, 0, 0, 0], 8080));
    tracing::info!(%addr, "starting api server");
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}

async fn healthz() -> &'static str {
    "ok"
}
