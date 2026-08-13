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

async fn create_invite(router: axum::Router, token: &str, org_id: &str, email: &str) -> (StatusCode, serde_json::Value) {
    request(
        router,
        Method::POST,
        &format!("/orgs/{org_id}/invites"),
        Some(token),
        Some(json!({ "email": email })),
    )
    .await
}

#[tokio::test]
async fn invite_then_accept_adds_member_and_shows_in_orgs_mine_and_summary() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "accept-flow-manager@example.com").await;
    let (invitee_token, invitee_id) = register(app_from(&state), "accept-flow-invitee@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &manager_token, "Accept Flow Bar").await;

    let (status, body) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "accept-flow-invitee@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    assert_eq!(body["invited_user_id"], invitee_id.to_string());
    assert_eq!(body["status"], "pending");
    let invite_id = body["id"].as_str().unwrap().to_string();

    // Shows up for the invitee across all orgs.
    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/invites/mine",
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let items = body.as_array().unwrap();
    assert_eq!(items.len(), 1);
    assert_eq!(items[0]["id"], invite_id);
    assert_eq!(items[0]["org_name"], "Accept Flow Bar");

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/invites/{invite_id}/accept"),
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(body["role"], "bartender");
    assert_eq!(body["user_id"], invitee_id.to_string());

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/mine",
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert!(body.as_array().unwrap().iter().any(|i| i["org_id"] == org_id));

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/summary",
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    let entry = body
        .as_array()
        .unwrap()
        .iter()
        .find(|i| i["org_id"] == org_id)
        .expect("accepted org should appear in /orgs/summary");
    assert_eq!(entry["role"], "bartender");
}

#[tokio::test]
async fn invite_then_decline_removes_it_without_joining() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "decline-flow-manager@example.com").await;
    let (invitee_token, _invitee_id) = register(app_from(&state), "decline-flow-invitee@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &manager_token, "Decline Flow Bar").await;

    let (status, body) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "decline-flow-invitee@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let invite_id = body["id"].as_str().unwrap().to_string();

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/invites/{invite_id}/decline"),
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(body["status"], "declined");

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/invites/mine",
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(body.as_array().unwrap().len(), 0);

    let (status, body) = request(
        app_from(&state),
        Method::GET,
        "/orgs/mine",
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert!(!body.as_array().unwrap().iter().any(|i| i["org_id"] == org_id));
}

#[tokio::test]
async fn duplicate_pending_invite_is_a_conflict() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "dup-invite-manager@example.com").await;
    let (_invitee_token, _invitee_id) = register(app_from(&state), "dup-invite-invitee@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &manager_token, "Dup Invite Bar").await;

    let (first_status, _) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "dup-invite-invitee@example.com",
    )
    .await;
    assert_eq!(first_status, StatusCode::CREATED);

    let (second_status, _) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "dup-invite-invitee@example.com",
    )
    .await;
    assert_eq!(second_status, StatusCode::CONFLICT);
}

#[tokio::test]
async fn accept_by_wrong_user_is_forbidden() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "wrong-user-manager@example.com").await;
    let (_invitee_token, _invitee_id) = register(app_from(&state), "wrong-user-invitee@example.com").await;
    let (impostor_token, _impostor_id) = register(app_from(&state), "wrong-user-impostor@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &manager_token, "Wrong User Bar").await;

    let (status, body) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "wrong-user-invitee@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let invite_id = body["id"].as_str().unwrap().to_string();

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/invites/{invite_id}/accept"),
        Some(&impostor_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn accepting_an_already_actioned_invite_is_a_conflict() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "already-actioned-manager@example.com").await;
    let (invitee_token, _invitee_id) = register(app_from(&state), "already-actioned-invitee@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &manager_token, "Already Actioned Bar").await;

    let (status, body) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "already-actioned-invitee@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let invite_id = body["id"].as_str().unwrap().to_string();

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/invites/{invite_id}/accept"),
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK);

    let (status, _) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/invites/{invite_id}/accept"),
        Some(&invitee_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::CONFLICT);
}

#[tokio::test]
async fn inviting_an_existing_member_is_rejected() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "existing-member-manager@example.com").await;
    let (member_token, _member_id) = register(app_from(&state), "existing-member-member@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Existing Member Bar").await;
    let join_status = join_org(app_from(&state), &member_token, &invite_code).await;
    assert_eq!(join_status, StatusCode::CREATED);

    let (status, _) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "existing-member-member@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::CONFLICT);
}

#[tokio::test]
async fn inviting_a_nonexistent_email_is_not_found() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "no-such-email-manager@example.com").await;

    let (org_id, _invite_code) = create_org(app_from(&state), &manager_token, "No Such Email Bar").await;

    let (status, _) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "nobody-registered-with-this-email@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn non_manager_cannot_create_invite() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "non-manager-invite-manager@example.com").await;
    let (bartender_token, _bartender_id) =
        register(app_from(&state), "non-manager-invite-bartender@example.com").await;
    let (_target_token, _target_id) = register(app_from(&state), "non-manager-invite-target@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "Non Manager Invite Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    let (status, _) = create_invite(
        app_from(&state),
        &bartender_token,
        &org_id,
        "non-manager-invite-target@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn invite_creation_on_system_org_is_rejected() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, manager_id) =
        register(app_from(&state), "system-org-invite-manager@example.com").await;
    let (_target_token, _target_id) =
        register(app_from(&state), "system-org-invite-target@example.com").await;

    let org_id = common::insert_org_with_member(&state.db_pool, manager_id, "manager", "system").await;

    let (status, _) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id.to_string(),
        "system-org-invite-target@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn list_org_invites_shows_pending_rows_to_any_member() {
    let (state, _pg, _redis) = test_state().await;
    let (manager_token, _manager_id) = register(app_from(&state), "list-invites-manager@example.com").await;
    let (bartender_token, _bartender_id) =
        register(app_from(&state), "list-invites-bartender@example.com").await;
    let (_invitee_token, invitee_id) = register(app_from(&state), "list-invites-invitee@example.com").await;

    let (org_id, invite_code) = create_org(app_from(&state), &manager_token, "List Invites Bar").await;
    join_org(app_from(&state), &bartender_token, &invite_code).await;

    let (status, body) = create_invite(
        app_from(&state),
        &manager_token,
        &org_id,
        "list-invites-invitee@example.com",
    )
    .await;
    assert_eq!(status, StatusCode::CREATED);
    let invite_id = body["id"].as_str().unwrap().to_string();

    // Any member -- not just managers -- can see the pending row, matching
    // the members list's own any-role visibility.
    let (status, body) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/invites"),
        Some(&bartender_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    let items = body.as_array().unwrap();
    assert_eq!(items.len(), 1);
    assert_eq!(items[0]["id"], invite_id);
    // `register()`'s test helper always signs up as username "user" --
    // asserting the invited_user_id round-trips correctly is the meaningful
    // check here, not a distinct-per-user username the helper never sets.
    assert_eq!(items[0]["invited_user_id"], invitee_id.to_string());

    // A non-member cannot.
    let (outsider_token, _) = register(app_from(&state), "list-invites-outsider@example.com").await;
    let (status, _) = request(
        app_from(&state),
        Method::GET,
        &format!("/orgs/{org_id}/invites"),
        Some(&outsider_token),
        None,
    )
    .await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}
