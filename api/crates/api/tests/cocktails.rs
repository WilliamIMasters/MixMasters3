mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, insert_ingredient, register, request, test_state};
use serde_json::json;
use uuid::Uuid;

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

async fn promote(router: axum::Router, manager_token: &str, org_id: &str, user_id: Uuid, role: &str) {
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

fn ingredient_line(ingredient_id: Uuid) -> serde_json::Value {
    json!({
        "ingredient_id": ingredient_id,
        "qty": "45",
        "unit": "ml",
        "order_index": 0,
        "notes": null,
    })
}

#[tokio::test]
async fn personal_cocktail_crud_is_owner_only() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, _) = register(app_from(&state), "cocktail-owner@example.com").await;
    let (other_token, _) = register(app_from(&state), "cocktail-other@example.com").await;
    let ingredient_id = insert_ingredient(&state.db_pool).await;

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&owner_token),
        Some(json!({
            "name": "Old Fashioned",
            "tags": ["classic"],
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    let cocktail_id = body["id"].as_str().unwrap().to_string();
    assert_eq!(body["ingredients"].as_array().unwrap().len(), 1);

    // Owner can view; another user cannot.
    let (status, _) = request(
        app_from(&state),
        Method::GET,
        &format!("/cocktails/{cocktail_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);

    let (status, _) = request(
        app_from(&state),
        Method::GET,
        &format!("/cocktails/{cocktail_id}"),
        Some(&other_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // Another user cannot update or delete.
    let (status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/cocktails/{cocktail_id}"),
        Some(&other_token),
        Some(json!({ "name": "Hacked", "tags": [], "ingredients": null })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    let (status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/cocktails/{cocktail_id}"),
        Some(&other_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // Owner can update (and replace ingredients) and delete.
    let (status, body) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/cocktails/{cocktail_id}"),
        Some(&owner_token),
        Some(json!({
            "name": "Old Fashioned (updated)",
            "tags": ["classic", "whiskey"],
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(body["name"], "Old Fashioned (updated)");

    let (status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/cocktails/{cocktail_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::NO_CONTENT);
}

#[tokio::test]
async fn org_cocktail_role_matrix() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "cocktail-matrix-manager@example.com").await;
    let (bartender_token, _) = register(app_from(&state), "cocktail-matrix-bartender@example.com").await;
    let (supervisor_token, supervisor_id) =
        register(app_from(&state), "cocktail-matrix-supervisor@example.com").await;
    let ingredient_id = insert_ingredient(&state.db_pool).await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Cocktail Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;
    join_org(app_from(&state), &supervisor_token, &invite_code).await;
    promote(app_from(&state), &manager_token, &org_id, supervisor_id, "supervisor").await;

    // bartender cannot create an org cocktail
    let (status, _) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&bartender_token),
        Some(json!({
            "name": "Nope",
            "org_id": org_id,
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // supervisor can create
    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&supervisor_token),
        Some(json!({
            "name": "Margarita",
            "org_id": org_id,
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    let cocktail_id = body["id"].as_str().unwrap().to_string();

    // every role can view
    for token in [&manager_token, &bartender_token, &supervisor_token] {
        let (status, _) = request(
            app_from(&state),
            Method::GET,
            &format!("/cocktails/{cocktail_id}"),
            Some(token),
            None,
        )
        .await;
        assert_eq!(status, StatusCode::OK);
    }

    // bartender cannot update or delete
    let (status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/cocktails/{cocktail_id}"),
        Some(&bartender_token),
        Some(json!({ "name": "Hacked", "tags": [], "ingredients": null })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);

    // manager (not the creator) can update and delete
    let (status, body) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/cocktails/{cocktail_id}"),
        Some(&manager_token),
        Some(json!({ "name": "Margarita (updated)", "tags": [], "ingredients": null })),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(body["name"], "Margarita (updated)");
    // ingredients: null means "leave untouched" -- still present.
    assert_eq!(body["ingredients"].as_array().unwrap().len(), 1);

    let (status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/cocktails/{cocktail_id}"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::NO_CONTENT);
}

#[tokio::test]
async fn unknown_ingredient_id_is_rejected() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "bad-ingredient@example.com").await;

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({
            "name": "Nonexistent",
            "ingredients": [ingredient_line(Uuid::new_v4())],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{body:?}");
}

#[tokio::test]
async fn personal_cocktail_cannot_have_a_collection() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "personal-collection@example.com").await;
    let ingredient_id = insert_ingredient(&state.db_pool).await;

    let (org_id, _) = create_org(app_from(&state), &token, "Collection Owner Bar").await;
    let (_, collection_body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&token),
        Some(json!({ "name": "A Menu", "description": null })),
    )
    .await;
    let collection_id = collection_body["id"].as_str().unwrap().to_string();

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({
            "name": "Should Fail",
            "collection_id": collection_id,
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{body:?}");
}

#[tokio::test]
async fn cross_org_collection_id_is_rejected() {
    let (state, _pg, _redis) = test_state().await;
    let (token_a, _) = register(app_from(&state), "cross-org-a@example.com").await;
    let (token_b, _) = register(app_from(&state), "cross-org-b@example.com").await;
    let ingredient_id = insert_ingredient(&state.db_pool).await;

    let (org_a, _) = create_org(app_from(&state), &token_a, "Org A").await;
    let (org_b, _) = create_org(app_from(&state), &token_b, "Org B").await;

    let (_, collection_b) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_b}/collections"),
        Some(&token_b),
        Some(json!({ "name": "B's Menu", "description": null })),
    )
    .await;
    let collection_b_id = collection_b["id"].as_str().unwrap().to_string();

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token_a),
        Some(json!({
            "name": "Should Fail",
            "org_id": org_a,
            "collection_id": collection_b_id,
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::BAD_REQUEST, "{body:?}");
}

#[tokio::test]
async fn system_org_cocktail_create_rejected_regardless_of_role() {
    let (state, _pg, _redis) = test_state().await;
    let (token, user_id) = register(app_from(&state), "sys-cocktail-manager@example.com").await;
    let ingredient_id = insert_ingredient(&state.db_pool).await;
    let org_id = common::insert_org_with_member(&state.db_pool, user_id, "manager", "system").await;

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({
            "name": "Sneaky Classic",
            "org_id": org_id,
            "ingredients": [ingredient_line(ingredient_id)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}
