mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, insert_ingredient, register, request, test_state};
use serde_json::json;
use uuid::Uuid;

fn ingredient_line(ingredient_id: Uuid) -> serde_json::Value {
    json!({
        "ingredient_id": ingredient_id,
        "qty": "45",
        "unit": "ml",
        "order_index": 0,
        "notes": null,
    })
}

async fn create_org(router: axum::Router, token: &str, name: &str) -> (String, String) {
    let (status, body) = request(
        router,
        Method::POST,
        "/orgs",
        Some(token),
        Some(json!({ "name": name, "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "create org failed: {body:?}");
    (
        body["id"].as_str().unwrap().to_string(),
        body["invite_code"].as_str().unwrap().to_string(),
    )
}

async fn join_org(router: axum::Router, token: &str, invite_code: &str) {
    let (status, _) = request(
        router,
        Method::POST,
        "/orgs/join",
        Some(token),
        Some(json!({ "invite_code": invite_code })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
}

async fn promote(router: axum::Router, manager_token: &str, org_id: &str, user_id: &str, role: &str) {
    let (status, _) = request(
        router,
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{user_id}"),
        Some(manager_token),
        Some(json!({ "role": role })),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
}

#[tokio::test]
async fn create_and_view_collection() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "coll-manager@example.com").await;
    let (org_id, _) = create_org(app_from(&state), &manager_token, "Collection Bar").await;

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&manager_token),
        Some(json!({ "name": "Summer Menu", "description": "seasonal" })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    let collection_id = body["id"].as_str().unwrap().to_string();

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/collections/{collection_id}"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["name"], "Summer Menu");
}

#[tokio::test]
async fn collection_role_matrix() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "coll-matrix-manager@example.com").await;
    let (bartender_token, bartender_id) =
        register(app_from(&state), "coll-matrix-bartender@example.com").await;
    let (supervisor_token, supervisor_id) =
        register(app_from(&state), "coll-matrix-supervisor@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Matrix Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;
    join_org(app_from(&state), &supervisor_token, &invite_code).await;
    promote(
        app_from(&state),
        &manager_token,
        &org_id,
        &supervisor_id.to_string(),
        "supervisor",
    )
    .await;

    // bartender cannot create
    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&bartender_token),
        Some(json!({ "name": "Nope", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
    let _ = bartender_id;

    // supervisor can create
    let (status, body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&supervisor_token),
        Some(json!({ "name": "Supervisor Menu", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let collection_id = body["id"].as_str().unwrap().to_string();

    // bartender cannot update or delete
    let (status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/collections/{collection_id}"),
        Some(&bartender_token),
        Some(json!({ "name": "Hacked", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    let (status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/collections/{collection_id}"),
        Some(&bartender_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // manager can update and delete
    let (status, body) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/collections/{collection_id}"),
        Some(&manager_token),
        Some(json!({ "name": "Renamed Menu", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["name"], "Renamed Menu");

    let (status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/collections/{collection_id}"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::NO_CONTENT);
}

#[tokio::test]
async fn system_org_collection_create_rejected_regardless_of_role() {
    let (state, _pg, _redis) = test_state().await;
    let (token, user_id) = register(app_from(&state), "sys-coll-manager@example.com").await;
    let org_id = common::insert_org_with_member(&state.db_pool, user_id, "manager", "system").await;

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&token),
        Some(json!({ "name": "Sneaky", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn list_collections_includes_cocktail_count() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "menu-count-manager@example.com").await;
    let ingredient_id = insert_ingredient(&state.db_pool).await;

    let (org_id, _) = create_org(app_from(&state), &manager_token, "Menu Count Bar").await;

    let (status, empty_menu) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&manager_token),
        Some(json!({ "name": "Empty Menu", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let empty_menu_id = empty_menu["id"].as_str().unwrap().to_string();

    let (status, full_menu) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&manager_token),
        Some(json!({ "name": "Full Menu", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let full_menu_id = full_menu["id"].as_str().unwrap().to_string();

    for name in ["Cocktail One", "Cocktail Two"] {
        let (status, body) = request(
            app_from(&state),
            Method::POST,
            "/cocktails",
            Some(&manager_token),
            Some(json!({
                "name": name,
                "org_id": org_id,
                "collection_id": full_menu_id,
                "ingredients": [ingredient_line(ingredient_id)],
            })),
        )
        .await;
        assert_eq!(status, StatusCode::CREATED, "{body:?}");
    }

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/collections"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let items = body.as_array().unwrap();
    let empty = items.iter().find(|c| c["id"] == empty_menu_id).unwrap();
    let full = items.iter().find(|c| c["id"] == full_menu_id).unwrap();
    assert_eq!(empty["cocktail_count"], 0);
    assert_eq!(full["cocktail_count"], 2);
}
