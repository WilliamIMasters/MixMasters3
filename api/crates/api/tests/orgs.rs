mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, register, request, test_state};
use serde_json::json;

async fn create_org(router: axum::Router, token: &str, name: &str) -> (String, String) {
    let (status, body) = request(
        router,
        Method::POST,
        "/orgs",
        Some(token),
        Some(json!({ "name": name, "description": "a test org" })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "create org failed: {body:?}");
    (
        body["id"].as_str().unwrap().to_string(),
        body["invite_code"].as_str().unwrap().to_string(),
    )
}

async fn join_org(router: axum::Router, token: &str, invite_code: &str) -> StatusCode {
    let (status, _) = request(
        router,
        Method::POST,
        "/orgs/join",
        Some(token),
        Some(json!({ "invite_code": invite_code })),
    )
    .await;
    status
}

#[tokio::test]
async fn create_org_returns_it_and_creator_can_view_it() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "org-creator@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &token, "Test Bar").await;
    assert!(!invite_code.is_empty());

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["name"], "Test Bar");
}

#[tokio::test]
async fn join_via_invite_code_adds_bartender_member() {
    let (state, _pg, _redis) = test_state().await;
    let (token_a, _) = register(app_from(&state), "join-a@example.com").await;
    let (token_b, user_b) = register(app_from(&state), "join-b@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &token_a, "Join Test Bar").await;
    let join_status = join_org(app_from(&state), &token_b, &invite_code).await;
    assert_eq!(join_status, StatusCode::CREATED);

    let (status, members) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/members"),
        Some(&token_a),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let members = members.as_array().unwrap();
    assert_eq!(members.len(), 2);
    let member_b = members
        .iter()
        .find(|m| m["user_id"] == user_b.to_string())
        .unwrap();
    assert_eq!(member_b["role"], "bartender");
}

#[tokio::test]
async fn join_with_invalid_invite_code_is_rejected() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "bad-code@example.com").await;

    let status = join_org(app_from(&state), &token, "not-a-real-code").await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn update_org_role_matrix() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "update-org-manager@example.com").await;
    let (bartender_token, _) = register(app_from(&state), "update-org-bartender@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Update Org Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    let (bartender_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}"),
        Some(&bartender_token),
        Some(json!({ "name": "Hacked", "description": null })),
    )
    .await;
    assert_eq!(bartender_status, StatusCode::FORBIDDEN);

    let (manager_status, body) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}"),
        Some(&manager_token),
        Some(json!({ "name": "Renamed Bar", "description": null })),
    )
    .await;
    assert_eq!(manager_status, StatusCode::OK);
    assert_eq!(body["name"], "Renamed Bar");
}

#[tokio::test]
async fn delete_org_role_matrix() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "delete-org-manager@example.com").await;
    let (bartender_token, _) = register(app_from(&state), "delete-org-bartender@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Delete Org Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    let (bartender_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}"),
        Some(&bartender_token),
        None,
    )
    .await;
    assert_eq!(bartender_status, StatusCode::FORBIDDEN);

    let (manager_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(manager_status, StatusCode::NO_CONTENT);
}

#[tokio::test]
async fn update_member_role_requires_manager() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "role-manager@example.com").await;
    let (bartender_token, bartender_id) = register(app_from(&state), "role-bartender@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Role Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    // A bartender cannot promote themselves.
    let (self_promote_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{bartender_id}"),
        Some(&bartender_token),
        Some(json!({ "role": "manager" })),
    )
    .await;
    assert_eq!(self_promote_status, StatusCode::FORBIDDEN);

    // The manager can promote them to supervisor.
    let (promote_status, body) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{bartender_id}"),
        Some(&manager_token),
        Some(json!({ "role": "supervisor" })),
    )
    .await;
    assert_eq!(promote_status, StatusCode::OK);
    assert_eq!(body["role"], "supervisor");
}

#[tokio::test]
async fn remove_member_requires_manager() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "remove-manager@example.com").await;
    let (bartender_token, bartender_id) = register(app_from(&state), "remove-bartender@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Remove Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    let (self_remove_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}/members/{bartender_id}"),
        Some(&bartender_token),
        None,
    )
    .await;
    assert_eq!(self_remove_status, StatusCode::FORBIDDEN);

    let (remove_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}/members/{bartender_id}"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(remove_status, StatusCode::NO_CONTENT);

    let (_, members) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/members"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(members.as_array().unwrap().len(), 1);
}

#[tokio::test]
async fn all_roles_can_view_org_and_members() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "view-manager@example.com").await;
    let (bartender_token, _) = register(app_from(&state), "view-bartender@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "View Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    for token in [&manager_token, &bartender_token] {
        let (status, _) = request(
            app_from(&state),
            Method::GET,
            &format!("/orgs/{org_id}"),
            Some(token),
            None,
        )
        .await;
        assert_eq!(status, StatusCode::OK);

        let (status, _) = request(
            app_from(&state),
            Method::GET,
            &format!("/orgs/{org_id}/members"),
            Some(token),
            None,
        )
        .await;
        assert_eq!(status, StatusCode::OK);
    }
}

#[tokio::test]
async fn non_member_cannot_view_org() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, _) = register(app_from(&state), "private-owner@example.com").await;
    let (outsider_token, _) = register(app_from(&state), "outsider@example.com").await;

    let (org_id, _) = create_org(app_from(&state), &owner_token, "Private Bar").await;

    let (status, _) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&outsider_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn system_org_mutations_are_rejected_regardless_of_role() {
    let (state, _pg, _redis) = test_state().await;
    let (token, user_id) = register(app_from(&state), "system-org-manager@example.com").await;

    let org_id = common::insert_org_with_member(&state.db_pool, user_id, "manager", "system").await;

    let (patch_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}"),
        Some(&token),
        Some(json!({ "name": "Hacked Classics", "description": null })),
    )
    .await;
    assert_eq!(patch_status, StatusCode::FORBIDDEN);

    let (delete_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}"),
        Some(&token),
        None,
    )
    .await;
    assert_eq!(delete_status, StatusCode::FORBIDDEN);

    let (create_collection_status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&token),
        Some(json!({ "name": "Sneaky Collection", "description": null })),
    )
    .await;
    assert_eq!(create_collection_status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn list_my_orgs_returns_every_membership_with_role() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = register(app_from(&state), "mine-manager@example.com").await;
    let (bartender_token, _) = register(app_from(&state), "mine-bartender@example.com").await;

    let (org_a_id, invite_a) = create_org(app_from(&state), &manager_token, "Mine Org A").await;
    let (org_b_id, _invite_b) = create_org(app_from(&state), &manager_token, "Mine Org B").await;
    join_org(app_from(&state), &bartender_token, &invite_a).await;

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/mine",
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let items = body.as_array().unwrap();
    assert_eq!(items.len(), 2);
    for item in items {
        assert_eq!(item["role"], "manager");
        let org_id = item["org_id"].as_str().unwrap();
        assert!(org_id == org_a_id || org_id == org_b_id);
    }

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/mine",
        Some(&bartender_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let items = body.as_array().unwrap();
    assert_eq!(items.len(), 1);
    assert_eq!(items[0]["org_id"], org_a_id);
    assert_eq!(items[0]["role"], "bartender");
}
