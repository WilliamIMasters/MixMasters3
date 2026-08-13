#![allow(dead_code)]

use api::{app, AppState};
use axum::{
    body::Body,
    http::{Method, Request, StatusCode},
};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use testcontainers_modules::{
    postgres::Postgres,
    redis::Redis,
    testcontainers::{runners::AsyncRunner, ContainerAsync, ImageExt},
};
use tower::ServiceExt;
use uuid::Uuid;

pub async fn test_state() -> (AppState, ContainerAsync<Postgres>, ContainerAsync<Redis>) {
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

pub async fn request(
    router: axum::Router,
    method: Method,
    uri: &str,
    token: Option<&str>,
    body: Option<Value>,
) -> (StatusCode, Value) {
    let mut builder = Request::builder().method(method).uri(uri);
    if let Some(token) = token {
        builder = builder.header("authorization", format!("Bearer {token}"));
    }
    let body = match body {
        Some(b) => {
            builder = builder.header("content-type", "application/json");
            Body::from(b.to_string())
        }
        None => Body::empty(),
    };
    let response = router.oneshot(builder.body(body).unwrap()).await.unwrap();
    let status = response.status();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    let json = if bytes.is_empty() {
        Value::Null
    } else {
        serde_json::from_slice(&bytes).unwrap_or(Value::Null)
    };
    (status, json)
}

pub async fn post_json(router: axum::Router, uri: &str, body: Value) -> (StatusCode, Value) {
    request(router, Method::POST, uri, None, Some(body)).await
}

/// Registers a new user and returns `(access_token, user_id)`.
pub async fn register(router: axum::Router, email: &str) -> (String, Uuid) {
    register_with_username(router, email, "user").await
}

/// Same as `register`, but with a caller-chosen username -- needed by tests
/// that assert on a specific username showing up somewhere (e.g. the member
/// list), where `register`'s hardcoded "user" can't distinguish rows.
pub async fn register_with_username(router: axum::Router, email: &str, username: &str) -> (String, Uuid) {
    let (status, body) = post_json(
        router,
        "/auth/register",
        json!({ "email": email, "username": username, "password": "password123" }),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "register failed: {body:?}");
    let access_token = body["access_token"].as_str().unwrap().to_string();
    let user_id: Uuid = body["user"]["id"].as_str().unwrap().parse().unwrap();
    (access_token, user_id)
}

/// Inserts a standalone ingredient row directly (bypasses the API -- there is
/// no user-facing endpoint for ingredients; only the seeder writes them).
pub async fn insert_ingredient(pool: &db::DbPool) -> Uuid {
    let id: Uuid = sqlx::query_scalar!(
        "INSERT INTO ingredients (name, category) VALUES ($1, 'Spirit') RETURNING id",
        format!("Test Ingredient {}", Uuid::new_v4()),
    )
    .fetch_one(pool)
    .await
    .unwrap();
    id
}

/// Inserts an org (of any `org_type`) with `user_id` as a member with `role`,
/// directly via SQL. Used to set up states the real API can never produce on
/// its own -- e.g. a `manager` membership in a `system` org, which has no
/// join path and no `org_members` rows in production. For a `standard` org,
/// `user_id` also becomes its owner (the `orgs_owner_id_matches_org_type`
/// CHECK requires every standard org to have one); system orgs stay ownerless.
pub async fn insert_org_with_member(
    pool: &db::DbPool,
    user_id: Uuid,
    role: &str,
    org_type: &str,
) -> Uuid {
    let owner_id = (org_type == "standard").then_some(user_id);
    let org_id: Uuid = sqlx::query_scalar!(
        "INSERT INTO orgs (name, org_type, owner_id) VALUES ($1, $2, $3) RETURNING id",
        format!("Test Org {}", Uuid::new_v4()),
        org_type,
        owner_id,
    )
    .fetch_one(pool)
    .await
    .unwrap();
    sqlx::query!(
        "INSERT INTO org_members (org_id, user_id, role) VALUES ($1, $2, $3)",
        org_id,
        user_id,
        role,
    )
    .execute(pool)
    .await
    .unwrap();
    org_id
}

pub fn app_from(state: &AppState) -> axum::Router {
    app(state.clone())
}
