use std::fmt;

use axum::{extract::State, http::StatusCode, Json};
use db::error::DbError;
use serde::{Deserialize, Serialize};
use uuid::Uuid;
use validator::Validate;

use super::{jwt, password};
use crate::{error::ApiError, AppState};

#[derive(Deserialize, Validate)]
pub struct RegisterRequest {
    #[validate(email)]
    pub email: String,
    #[validate(length(min = 1, max = 64))]
    pub username: String,
    #[validate(length(min = 8))]
    pub password: String,
}

impl fmt::Debug for RegisterRequest {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("RegisterRequest")
            .field("email", &self.email)
            .field("username", &self.username)
            .field("password", &"[REDACTED]")
            .finish()
    }
}

#[derive(Deserialize, Validate)]
pub struct LoginRequest {
    #[validate(email)]
    pub email: String,
    #[validate(length(min = 1))]
    pub password: String,
}

impl fmt::Debug for LoginRequest {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("LoginRequest")
            .field("email", &self.email)
            .field("password", &"[REDACTED]")
            .finish()
    }
}

#[derive(Deserialize)]
pub struct RefreshRequest {
    pub refresh_token: String,
}

impl fmt::Debug for RefreshRequest {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("RefreshRequest")
            .field("refresh_token", &"[REDACTED]")
            .finish()
    }
}

#[derive(Deserialize)]
pub struct LogoutRequest {
    pub refresh_token: String,
}

impl fmt::Debug for LogoutRequest {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.debug_struct("LogoutRequest")
            .field("refresh_token", &"[REDACTED]")
            .finish()
    }
}

#[derive(Serialize)]
pub struct UserResponse {
    pub id: Uuid,
    pub email: String,
    pub username: String,
    pub avatar_url: Option<String>,
}

impl From<db::users::User> for UserResponse {
    fn from(u: db::users::User) -> Self {
        Self {
            id: u.id,
            email: u.email,
            username: u.username,
            avatar_url: u.avatar_url,
        }
    }
}

#[derive(Serialize)]
pub struct AuthResponse {
    pub access_token: String,
    pub refresh_token: String,
    pub user: UserResponse,
}

#[derive(Serialize)]
pub struct TokenPair {
    pub access_token: String,
    pub refresh_token: String,
}

pub async fn register(
    State(mut state): State<AppState>,
    Json(body): Json<RegisterRequest>,
) -> Result<(StatusCode, Json<AuthResponse>), ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;

    let hash = password::hash_password(&body.password)?;
    let user = db::users::create(&state.db_pool, &body.email, &body.username, &hash).await?;

    let access_token = jwt::encode_access_token(user.id, state.jwt_secret.as_bytes())?;
    let refresh_token = db::sessions::issue(&mut state.redis, user.id).await?;

    Ok((
        StatusCode::CREATED,
        Json(AuthResponse {
            access_token,
            refresh_token,
            user: user.into(),
        }),
    ))
}

pub async fn login(
    State(mut state): State<AppState>,
    Json(body): Json<LoginRequest>,
) -> Result<Json<AuthResponse>, ApiError> {
    body.validate()
        .map_err(|e| ApiError::Validation(e.to_string()))?;

    let user = db::users::find_by_email(&state.db_pool, &body.email)
        .await?
        .ok_or(ApiError::Unauthorized)?;

    if !password::verify_password(&body.password, &user.password_hash) {
        return Err(ApiError::Unauthorized);
    }

    let access_token = jwt::encode_access_token(user.id, state.jwt_secret.as_bytes())?;
    let refresh_token = db::sessions::issue(&mut state.redis, user.id).await?;

    Ok(Json(AuthResponse {
        access_token,
        refresh_token,
        user: user.into(),
    }))
}

pub async fn refresh(
    State(mut state): State<AppState>,
    Json(body): Json<RefreshRequest>,
) -> Result<Json<TokenPair>, ApiError> {
    let user_id = match db::sessions::verify_and_consume(&mut state.redis, &body.refresh_token).await
    {
        Ok(user_id) => user_id,
        Err(DbError::NotFound) => return Err(ApiError::Unauthorized),
        Err(e) => return Err(e.into()),
    };

    let access_token = jwt::encode_access_token(user_id, state.jwt_secret.as_bytes())?;
    let refresh_token = db::sessions::issue(&mut state.redis, user_id).await?;

    Ok(Json(TokenPair {
        access_token,
        refresh_token,
    }))
}

pub async fn logout(
    State(mut state): State<AppState>,
    Json(body): Json<LogoutRequest>,
) -> Result<StatusCode, ApiError> {
    let _ = db::sessions::verify_and_consume(&mut state.redis, &body.refresh_token).await;
    Ok(StatusCode::NO_CONTENT)
}
