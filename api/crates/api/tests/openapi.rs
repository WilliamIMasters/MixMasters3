mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, request, test_state};

#[tokio::test]
async fn openapi_json_is_served_and_valid() {
    let (state, _pg, _redis) = test_state().await;

    let (status, body) = request(app_from(&state), Method::GET, "/openapi.json", None, None).await;

    assert_eq!(status, StatusCode::OK);
    assert!(body.get("paths").is_some(), "{body:?}");
    assert!(body["paths"].get("/cocktails").is_some(), "{body:?}");
}
