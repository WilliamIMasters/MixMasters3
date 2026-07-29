mod common;

use axum::http::StatusCode;
use common::{app_from, post_json, test_state};
use serde_json::json;

fn register_body(email: &str) -> serde_json::Value {
    json!({ "email": email, "username": "alice", "password": "password123" })
}

#[tokio::test]
async fn register_creates_user_and_returns_tokens() {
    let (state, _pg, _redis) = test_state().await;
    let (status, body) = post_json(
        app_from(&state),
        "/auth/register",
        register_body("register-ok@example.com"),
    )
    .await;

    assert_eq!(status, StatusCode::CREATED);
    assert!(body["access_token"].is_string());
    assert!(body["refresh_token"].is_string());
    assert_eq!(body["user"]["email"], "register-ok@example.com");
}

#[tokio::test]
async fn register_duplicate_email_conflicts() {
    let (state, _pg, _redis) = test_state().await;

    let (first_status, _) = post_json(
        app_from(&state),
        "/auth/register",
        register_body("dup@example.com"),
    )
    .await;
    assert_eq!(first_status, StatusCode::CREATED);

    let (second_status, _) = post_json(
        app_from(&state),
        "/auth/register",
        register_body("dup@example.com"),
    )
    .await;
    assert_eq!(second_status, StatusCode::CONFLICT);
}

#[tokio::test]
async fn login_with_correct_password_succeeds() {
    let (state, _pg, _redis) = test_state().await;

    post_json(
        app_from(&state),
        "/auth/register",
        register_body("login-ok@example.com"),
    )
    .await;

    let (status, body) = post_json(
        app_from(&state),
        "/auth/login",
        json!({ "email": "login-ok@example.com", "password": "password123" }),
    )
    .await;

    assert_eq!(status, StatusCode::OK);
    assert!(body["access_token"].is_string());
    assert!(body["refresh_token"].is_string());
}

#[tokio::test]
async fn login_with_wrong_password_rejected() {
    let (state, _pg, _redis) = test_state().await;

    post_json(
        app_from(&state),
        "/auth/register",
        register_body("wrong-pass@example.com"),
    )
    .await;

    let (status, _) = post_json(
        app_from(&state),
        "/auth/login",
        json!({ "email": "wrong-pass@example.com", "password": "not-the-password" }),
    )
    .await;

    assert_eq!(status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn login_nonexistent_user_rejected() {
    let (state, _pg, _redis) = test_state().await;

    let (status, _) = post_json(
        app_from(&state),
        "/auth/login",
        json!({ "email": "nobody@example.com", "password": "password123" }),
    )
    .await;

    assert_eq!(status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn refresh_rotates_token_and_old_token_is_rejected() {
    let (state, _pg, _redis) = test_state().await;

    let (_, register_response) = post_json(
        app_from(&state),
        "/auth/register",
        register_body("refresh@example.com"),
    )
    .await;
    let old_refresh_token = register_response["refresh_token"]
        .as_str()
        .unwrap()
        .to_string();

    let (status, refreshed) = post_json(
        app_from(&state),
        "/auth/refresh",
        json!({ "refresh_token": old_refresh_token }),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let new_refresh_token = refreshed["refresh_token"].as_str().unwrap().to_string();
    assert_ne!(old_refresh_token, new_refresh_token);

    // Reusing the pre-rotation token must now fail.
    let (reuse_status, _) = post_json(
        app_from(&state),
        "/auth/refresh",
        json!({ "refresh_token": old_refresh_token }),
    )
    .await;
    assert_eq!(reuse_status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn logout_revokes_refresh_token() {
    let (state, _pg, _redis) = test_state().await;

    let (_, register_response) = post_json(
        app_from(&state),
        "/auth/register",
        register_body("logout@example.com"),
    )
    .await;
    let refresh_token = register_response["refresh_token"]
        .as_str()
        .unwrap()
        .to_string();

    let (logout_status, _) = post_json(
        app_from(&state),
        "/auth/logout",
        json!({ "refresh_token": refresh_token }),
    )
    .await;
    assert_eq!(logout_status, StatusCode::NO_CONTENT);

    let (status, _) = post_json(
        app_from(&state),
        "/auth/refresh",
        json!({ "refresh_token": refresh_token }),
    )
    .await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
}
