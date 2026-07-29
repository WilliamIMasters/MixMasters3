mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, insert_ingredient, register, request, test_state};

#[tokio::test]
async fn list_ingredients_returns_seeded_rows() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "ingredients-reader@example.com").await;

    let id_a = insert_ingredient(&state.db_pool).await;
    let id_b = insert_ingredient(&state.db_pool).await;

    let (status, body) = request(app_from(&state), Method::GET, "/ingredients", Some(&token), None).await;
    assert_eq!(status, StatusCode::OK);
    let ids: Vec<String> = body
        .as_array()
        .unwrap()
        .iter()
        .map(|row| row["id"].as_str().unwrap().to_string())
        .collect();
    assert!(ids.contains(&id_a.to_string()));
    assert!(ids.contains(&id_b.to_string()));
}

#[tokio::test]
async fn list_ingredients_requires_auth() {
    let (state, _pg, _redis) = test_state().await;

    let (status, _) = request(app_from(&state), Method::GET, "/ingredients", None, None).await;
    assert_eq!(status, StatusCode::UNAUTHORIZED);
}
