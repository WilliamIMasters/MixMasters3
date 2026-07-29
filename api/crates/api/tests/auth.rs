use api::{app, AppState};
use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use testcontainers_modules::{
    postgres::Postgres,
    redis::Redis,
    testcontainers::{runners::AsyncRunner, ContainerAsync, ImageExt},
};
use tower::ServiceExt;

async fn test_state() -> (AppState, ContainerAsync<Postgres>, ContainerAsync<Redis>) {
    // Pinned to match the production image (docker-compose.yml) -- gen_random_uuid()
    // requires Postgres 13+ and isn't available on testcontainers-modules' older default tag.
    let pg_container = Postgres::default().with_tag("16-alpine").start().await.unwrap();
    let pg_port = pg_container.get_host_port_ipv4(5432).await.unwrap();
    let pg_url = format!("postgres://postgres:postgres@127.0.0.1:{pg_port}/postgres");
    let db_pool = db::connect(&pg_url).await.unwrap();
    sqlx::migrate!("../../migrations").run(&db_pool).await.unwrap();

    let redis_container = Redis::default().start().await.unwrap();
    let redis_port = redis_container.get_host_port_ipv4(6379).await.unwrap();
    let redis_url = format!("redis://127.0.0.1:{redis_port}");
    let redis = db::connect_redis(&redis_url).await.unwrap();

    (
        AppState {
            db_pool,
            redis,
            jwt_secret: "test-secret".into(),
        },
        pg_container,
        redis_container,
    )
}

async fn post_json(router: axum::Router, uri: &str, body: Value) -> (StatusCode, Value) {
    let response = router
        .oneshot(
            Request::builder()
                .method("POST")
                .uri(uri)
                .header("content-type", "application/json")
                .body(Body::from(body.to_string()))
                .unwrap(),
        )
        .await
        .unwrap();
    let status = response.status();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    let json = if bytes.is_empty() {
        Value::Null
    } else {
        serde_json::from_slice(&bytes).unwrap()
    };
    (status, json)
}

fn register_body(email: &str) -> Value {
    json!({ "email": email, "username": "alice", "password": "password123" })
}

#[tokio::test]
async fn register_creates_user_and_returns_tokens() {
    let (state, _pg, _redis) = test_state().await;
    let (status, body) = post_json(
        app(state),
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
    let router = app(state);

    let (first_status, _) = post_json(
        router.clone(),
        "/auth/register",
        register_body("dup@example.com"),
    )
    .await;
    assert_eq!(first_status, StatusCode::CREATED);

    let (second_status, _) =
        post_json(router, "/auth/register", register_body("dup@example.com")).await;
    assert_eq!(second_status, StatusCode::CONFLICT);
}

#[tokio::test]
async fn login_with_correct_password_succeeds() {
    let (state, _pg, _redis) = test_state().await;
    let router = app(state);

    post_json(
        router.clone(),
        "/auth/register",
        register_body("login-ok@example.com"),
    )
    .await;

    let (status, body) = post_json(
        router,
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
    let router = app(state);

    post_json(
        router.clone(),
        "/auth/register",
        register_body("wrong-pass@example.com"),
    )
    .await;

    let (status, _) = post_json(
        router,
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
        app(state),
        "/auth/login",
        json!({ "email": "nobody@example.com", "password": "password123" }),
    )
    .await;

    assert_eq!(status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn refresh_rotates_token_and_old_token_is_rejected() {
    let (state, _pg, _redis) = test_state().await;
    let router = app(state);

    let (_, register_body) = post_json(
        router.clone(),
        "/auth/register",
        register_body("refresh@example.com"),
    )
    .await;
    let old_refresh_token = register_body["refresh_token"].as_str().unwrap().to_string();

    let (status, refreshed) = post_json(
        router.clone(),
        "/auth/refresh",
        json!({ "refresh_token": old_refresh_token }),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let new_refresh_token = refreshed["refresh_token"].as_str().unwrap().to_string();
    assert_ne!(old_refresh_token, new_refresh_token);

    // Reusing the pre-rotation token must now fail.
    let (reuse_status, _) = post_json(
        router,
        "/auth/refresh",
        json!({ "refresh_token": old_refresh_token }),
    )
    .await;
    assert_eq!(reuse_status, StatusCode::UNAUTHORIZED);
}

#[tokio::test]
async fn logout_revokes_refresh_token() {
    let (state, _pg, _redis) = test_state().await;
    let router = app(state);

    let (_, register_body) = post_json(
        router.clone(),
        "/auth/register",
        register_body("logout@example.com"),
    )
    .await;
    let refresh_token = register_body["refresh_token"].as_str().unwrap().to_string();

    let (logout_status, _) = post_json(
        router.clone(),
        "/auth/logout",
        json!({ "refresh_token": refresh_token }),
    )
    .await;
    assert_eq!(logout_status, StatusCode::NO_CONTENT);

    let (status, _) = post_json(
        router,
        "/auth/refresh",
        json!({ "refresh_token": refresh_token }),
    )
    .await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
}
