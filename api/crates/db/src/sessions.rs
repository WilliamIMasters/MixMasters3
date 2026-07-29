use rand::RngCore;
use redis::AsyncCommands;
use sha2::{Digest, Sha256};
use uuid::Uuid;

use crate::error::DbError;

const REFRESH_TOKEN_TTL_SECS: u64 = 60 * 60 * 24 * 30; // 30 days

fn hash_secret(secret: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(secret.as_bytes());
    hex::encode(hasher.finalize())
}

fn redis_key(user_id: Uuid, token_id: &str) -> String {
    format!("refresh:{user_id}:{token_id}")
}

/// Issues a new refresh token for `user_id`, storing its hash in Redis with a TTL.
/// Returns the raw opaque token to hand to the client.
pub async fn issue(
    conn: &mut redis::aio::ConnectionManager,
    user_id: Uuid,
) -> Result<String, DbError> {
    let token_id = Uuid::new_v4().to_string();
    let mut secret_bytes = [0u8; 32];
    rand::thread_rng().fill_bytes(&mut secret_bytes);
    let secret = hex::encode(secret_bytes);

    let key = redis_key(user_id, &token_id);
    let hash = hash_secret(&secret);
    conn.set_ex::<_, _, ()>(&key, hash, REFRESH_TOKEN_TTL_SECS)
        .await
        .map_err(DbError::Redis)?;

    Ok(format!("{user_id}.{token_id}.{secret}"))
}

/// Verifies a presented raw refresh token and, if valid, deletes it (single-use,
/// which is what makes rotation and instant revocation work). Returns the
/// associated `user_id` on success.
pub async fn verify_and_consume(
    conn: &mut redis::aio::ConnectionManager,
    raw_token: &str,
) -> Result<Uuid, DbError> {
    let mut parts = raw_token.splitn(3, '.');
    let (user_id, token_id, secret) = match (parts.next(), parts.next(), parts.next()) {
        (Some(u), Some(t), Some(s)) => (u, t, s),
        _ => return Err(DbError::NotFound),
    };
    let user_id: Uuid = user_id.parse().map_err(|_| DbError::NotFound)?;

    let key = redis_key(user_id, token_id);
    let stored_hash: Option<String> = conn.get(&key).await.map_err(DbError::Redis)?;
    let stored_hash = stored_hash.ok_or(DbError::NotFound)?;

    if stored_hash != hash_secret(secret) {
        return Err(DbError::NotFound);
    }

    conn.del::<_, ()>(&key).await.map_err(DbError::Redis)?;
    Ok(user_id)
}
