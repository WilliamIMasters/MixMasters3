use axum::{
    extract::FromRequestParts,
    http::{header, request::Parts},
};
use chrono::Utc;
use jsonwebtoken::{decode, encode, DecodingKey, EncodingKey, Header, Validation};
use serde::{Deserialize, Serialize};
use uuid::Uuid;

use crate::{error::ApiError, AppState};

const ACCESS_TOKEN_TTL_SECS: i64 = 15 * 60;

#[derive(Debug, Clone, Copy, Serialize, Deserialize)]
pub struct JwtClaims {
    pub sub: Uuid,
    pub iat: i64,
    pub exp: i64,
}

pub fn encode_access_token(user_id: Uuid, secret: &[u8]) -> Result<String, ApiError> {
    let now = Utc::now().timestamp();
    let claims = JwtClaims {
        sub: user_id,
        iat: now,
        exp: now + ACCESS_TOKEN_TTL_SECS,
    };
    encode(&Header::default(), &claims, &EncodingKey::from_secret(secret)).map_err(|e| {
        tracing::error!(error = %e, "failed to encode access token");
        ApiError::Internal
    })
}

fn decode_access_token(token: &str, secret: &[u8]) -> Result<JwtClaims, ApiError> {
    decode::<JwtClaims>(token, &DecodingKey::from_secret(secret), &Validation::default())
        .map(|data| data.claims)
        .map_err(|_| ApiError::Unauthorized)
}

impl FromRequestParts<AppState> for JwtClaims {
    type Rejection = ApiError;

    async fn from_request_parts(
        parts: &mut Parts,
        state: &AppState,
    ) -> Result<Self, Self::Rejection> {
        let header_value = parts
            .headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .ok_or(ApiError::Unauthorized)?;
        let token = header_value
            .strip_prefix("Bearer ")
            .ok_or(ApiError::Unauthorized)?;
        decode_access_token(token, state.jwt_secret.as_bytes())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trips_a_valid_token() {
        let user_id = Uuid::new_v4();
        let secret = b"test-secret";
        let token = encode_access_token(user_id, secret).unwrap();
        let claims = decode_access_token(&token, secret).unwrap();
        assert_eq!(claims.sub, user_id);
    }

    #[test]
    fn rejects_an_expired_token() {
        let user_id = Uuid::new_v4();
        let secret = b"test-secret";
        let now = Utc::now().timestamp();
        let claims = JwtClaims {
            sub: user_id,
            iat: now - 1000,
            // Comfortably past jsonwebtoken's default 60s exp leeway.
            exp: now - 120,
        };
        let token = encode(&Header::default(), &claims, &EncodingKey::from_secret(secret)).unwrap();
        assert!(decode_access_token(&token, secret).is_err());
    }

    #[test]
    fn rejects_a_token_signed_with_a_different_secret() {
        let user_id = Uuid::new_v4();
        let token = encode_access_token(user_id, b"secret-a").unwrap();
        assert!(decode_access_token(&token, b"secret-b").is_err());
    }
}
