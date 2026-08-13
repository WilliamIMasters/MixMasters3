use sqlx::postgres::{PgPool, PgPoolOptions};

pub mod collections;
pub mod cocktails;
pub mod error;
pub mod ingredients;
pub mod org_invites;
pub mod org_members;
pub mod orgs;
pub mod pagination;
pub mod seed_constants;
pub mod sessions;
pub mod users;

pub type DbPool = PgPool;

/// Establishes the Postgres connection pool.
pub async fn connect(database_url: &str) -> Result<DbPool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(5)
        .connect(database_url)
        .await
}

/// Establishes an auto-reconnecting Redis connection, suitable for sharing
/// (cheaply `Clone`) across request handlers via app state.
pub async fn connect_redis(
    redis_url: &str,
) -> Result<redis::aio::ConnectionManager, redis::RedisError> {
    let client = redis::Client::open(redis_url)?;
    client.get_connection_manager().await
}
