use sqlx::postgres::{PgPool, PgPoolOptions};

pub mod seed_constants;

pub type DbPool = PgPool;

/// Establishes the Postgres connection pool. Real query modules land in milestone 3.
pub async fn connect(database_url: &str) -> Result<DbPool, sqlx::Error> {
    PgPoolOptions::new()
        .max_connections(5)
        .connect(database_url)
        .await
}

/// Establishes the Redis client. Session/cache usage lands in milestones 2/5.
pub fn connect_redis(redis_url: &str) -> Result<redis::Client, redis::RedisError> {
    redis::Client::open(redis_url)
}
