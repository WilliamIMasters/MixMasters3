mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, insert_ingredient, register, request, test_state};
use serde_json::json;

fn ingredient_line(ingredient_id: uuid::Uuid) -> serde_json::Value {
    json!({ "ingredient_id": ingredient_id, "qty": "30", "unit": "ml", "order_index": 0, "notes": null })
}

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
async fn list_members_includes_each_members_username() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _) = common::register_with_username(app_from(&state), "member-username-manager@example.com", "managername").await;
    let (bartender_token, _) = common::register_with_username(app_from(&state), "member-username-bartender@example.com", "bartendername").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Username Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    let (status, members) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/members"),
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let members = members.as_array().unwrap();
    assert_eq!(members.len(), 2);
    let usernames: Vec<&str> = members.iter().map(|m| m["username"].as_str().unwrap()).collect();
    assert!(usernames.contains(&"managername"));
    assert!(usernames.contains(&"bartendername"));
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

#[tokio::test]
async fn owner_cannot_remove_or_demote_self() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, owner_id) = register(app_from(&state), "owner-self-guard@example.com").await;

    let (org_id, _) = create_org(app_from(&state), &owner_token, "Owner Guard Bar").await;

    let (demote_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{owner_id}"),
        Some(&owner_token),
        Some(json!({ "role": "supervisor" })),
    )
    .await;
    assert_eq!(demote_status, StatusCode::FORBIDDEN);

    let (remove_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}/members/{owner_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(remove_status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn another_manager_cannot_remove_or_demote_the_owner() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, owner_id) = register(app_from(&state), "owner-target@example.com").await;
    let (other_token, other_id) = register(app_from(&state), "other-manager@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &owner_token, "Two Manager Bar").await;
    join_org(app_from(&state), &other_token, &invite_code).await;
    // Promote the second member to manager so they'd otherwise have write
    // access -- ownership protection must still hold even for a fellow manager.
    let (promote_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{other_id}"),
        Some(&owner_token),
        Some(json!({ "role": "manager" })),
    )
    .await;
    assert_eq!(promote_status, StatusCode::OK);

    let (demote_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{owner_id}"),
        Some(&other_token),
        Some(json!({ "role": "bartender" })),
    )
    .await;
    assert_eq!(demote_status, StatusCode::FORBIDDEN);

    let (remove_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}/members/{owner_id}"),
        Some(&other_token),
        None,
    )
    .await;
    assert_eq!(remove_status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn org_summary_returns_role_and_counts_per_org() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "summary-manager@example.com").await;
    let (bartender_token, _bartender_id) = register(app_from(&state), "summary-bartender@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Summary Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;
    let (create_status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&manager_token),
        Some(json!({ "name": "Summer Menu", "description": null })),
    )
    .await;
    assert_eq!(create_status, StatusCode::CREATED);

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/summary",
        Some(&manager_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let items = body.as_array().unwrap();
    let entry = items.iter().find(|i| i["org_id"] == org_id).unwrap();
    assert_eq!(entry["role"], "manager");
    assert_eq!(entry["member_count"], 2);
    assert_eq!(entry["menu_count"], 1);

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/summary",
        Some(&bartender_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let items = body.as_array().unwrap();
    let entry = items.iter().find(|i| i["org_id"] == org_id).unwrap();
    assert_eq!(entry["role"], "bartender");
    assert_eq!(entry["member_count"], 2);
    assert_eq!(entry["menu_count"], 1);
}

#[tokio::test]
async fn get_org_returns_owner_id_and_counts() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, owner_id) = register(app_from(&state), "detail-owner@example.com").await;
    let (member_token, _member_id) = register(app_from(&state), "detail-member@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &owner_token, "Detail Bar").await;

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["owner_id"], owner_id.to_string());
    assert_eq!(body["member_count"], 1);
    assert_eq!(body["menu_count"], 0);

    join_org(app_from(&state), &member_token, &invite_code).await;
    let (create_status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&owner_token),
        Some(json!({ "name": "House Menu", "description": null })),
    )
    .await;
    assert_eq!(create_status, StatusCode::CREATED);

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["owner_id"], owner_id.to_string());
    assert_eq!(body["member_count"], 2);
    assert_eq!(body["menu_count"], 1);
}

#[tokio::test]
async fn get_org_returns_unassigned_cocktail_count() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, _owner_id) = register(app_from(&state), "unassigned-count-owner@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;

    let (org_id, _invite_code) = create_org(app_from(&state), &owner_token, "Unassigned Count Bar").await;

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["unassigned_cocktail_count"], 0);

    let (create_status, menu_body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&owner_token),
        Some(json!({ "name": "House Menu", "description": null })),
    )
    .await;
    assert_eq!(create_status, StatusCode::CREATED);
    let collection_id = menu_body["id"].as_str().unwrap().to_string();

    // One cocktail on the menu, two without -- only the two unassigned ones
    // should count.
    for (name, collection) in [
        ("On Menu", Some(collection_id.as_str())),
        ("Unsorted A", None),
        ("Unsorted B", None),
    ] {
        let mut body = json!({
            "name": name,
            "org_id": org_id,
            "ingredients": [ingredient_line(ingredient)],
        });
        if let Some(c) = collection {
            body["collection_id"] = json!(c);
        }
        let (status, resp) = request(app_from(&state), Method::POST, "/cocktails", Some(&owner_token), Some(body)).await;
        assert_eq!(status, StatusCode::CREATED, "{resp:?}");
    }

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["unassigned_cocktail_count"], 2);
    assert_eq!(body["menu_count"], 1);
}

#[tokio::test]
async fn invites_mine_route_does_not_collide_with_org_id_route() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "route-check@example.com").await;
    let (org_id, _) = create_org(app_from(&state), &token, "Route Check Bar").await;

    // "/orgs/invites/mine" must hit the invites handler, not be captured by
    // the "/orgs/{org_id}" pattern with org_id = "invites".
    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/invites/mine",
        Some(&token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(body.as_array().unwrap().len(), 0);

    // A real org_id must still resolve normally after adding the invites routes.
    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["name"], "Route Check Bar");
}

#[tokio::test]
async fn transfer_ownership_promotes_recipient_and_updates_owner() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, owner_id) = register(app_from(&state), "transfer-owner@example.com").await;
    let (member_token, member_id) = register(app_from(&state), "transfer-member@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &owner_token, "Transfer Bar").await;
    // Joins as bartender -- transfer-ownership must promote them to manager.
    join_org(app_from(&state), &member_token, &invite_code).await;

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/transfer-ownership"),
        Some(&owner_token),
        Some(json!({ "new_owner_user_id": member_id })),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(body["owner_id"], member_id.to_string());

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body["owner_id"], member_id.to_string());

    let (status, members) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/members"),
        Some(&owner_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let member_row = members
        .as_array()
        .unwrap()
        .iter()
        .find(|m| m["user_id"] == member_id.to_string())
        .unwrap();
    assert_eq!(member_row["role"], "manager");

    // The old owner, now a regular manager, CAN be removed by the new owner.
    let (remove_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}/members/{owner_id}"),
        Some(&member_token),
        None,
    )
    .await;
    assert_eq!(remove_status, StatusCode::NO_CONTENT);

    // The new owner cannot remove/demote themself.
    let (self_remove_status, _) = request(
        app_from(&state),
        Method::DELETE,
        &format!("/orgs/{org_id}/members/{member_id}"),
        Some(&member_token),
        None,
    )
    .await;
    assert_eq!(self_remove_status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn transfer_ownership_rejects_non_member_target() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, _owner_id) = register(app_from(&state), "transfer-nonmember-owner@example.com").await;
    let (_outsider_token, outsider_id) =
        register(app_from(&state), "transfer-nonmember-outsider@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &owner_token, "Transfer NonMember Bar").await;

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/transfer-ownership"),
        Some(&owner_token),
        Some(json!({ "new_owner_user_id": outsider_id })),
    )
    .await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn transfer_ownership_rejects_when_caller_not_owner() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, owner_id) = register(app_from(&state), "transfer-notowner-owner@example.com").await;
    let (manager_token, manager_id) = register(app_from(&state), "transfer-notowner-manager@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &owner_token, "Transfer NotOwner Bar").await;
    join_org(app_from(&state), &manager_token, &invite_code).await;
    let (promote_status, _) = request(
        app_from(&state),
        Method::PATCH,
        &format!("/orgs/{org_id}/members/{manager_id}"),
        Some(&owner_token),
        Some(json!({ "role": "manager" })),
    )
    .await;
    assert_eq!(promote_status, StatusCode::OK);

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/transfer-ownership"),
        Some(&manager_token),
        Some(json!({ "new_owner_user_id": owner_id })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn transfer_ownership_rejects_on_system_org() {
    let (state, _pg, _redis) = test_state().await;
    let (token, user_id) = register(app_from(&state), "transfer-system-org@example.com").await;
    let (_other_token, other_id) = register(app_from(&state), "transfer-system-org-other@example.com").await;

    let org_id = common::insert_org_with_member(&state.db_pool, user_id, "manager", "system").await;

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/transfer-ownership"),
        Some(&token),
        Some(json!({ "new_owner_user_id": other_id })),
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}
