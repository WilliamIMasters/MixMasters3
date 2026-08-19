mod common;

use axum::http::{Method, StatusCode};
use common::{app_from, insert_ingredient, register, request, test_state};
use serde_json::{json, Value};

fn ingredient_line(ingredient_id: uuid::Uuid) -> Value {
    json!({ "ingredient_id": ingredient_id, "qty": "30", "unit": "ml", "order_index": 0, "notes": null })
}

async fn create_personal_cocktail(
    router: axum::Router,
    token: &str,
    name: &str,
    ingredient_ids: &[uuid::Uuid],
) -> Value {
    let ingredients: Vec<Value> = ingredient_ids
        .iter()
        .enumerate()
        .map(|(i, id)| {
            json!({ "ingredient_id": id, "qty": "30", "unit": "ml", "order_index": i, "notes": null })
        })
        .collect();
    let (status, body) = request(
        router,
        Method::POST,
        "/cocktails",
        Some(token),
        Some(json!({ "name": name, "ingredients": ingredients })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    body
}

async fn create_org(router: axum::Router, token: &str, name: &str) -> String {
    let (status, body) = request(
        router,
        Method::POST,
        "/orgs",
        Some(token),
        Some(json!({ "name": name, "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    body["id"].as_str().unwrap().to_string()
}

async fn search(router: axum::Router, token: &str, query: &str) -> (StatusCode, Value) {
    request(router, Method::GET, &format!("/cocktails?{query}"), Some(token), None).await
}

fn names(items: &Value) -> Vec<String> {
    items
        .as_array()
        .unwrap()
        .iter()
        .map(|c| c["name"].as_str().unwrap().to_string())
        .collect()
}

fn is_classic_by_name(items: &Value, name: &str) -> bool {
    items
        .as_array()
        .unwrap()
        .iter()
        .find(|c| c["name"].as_str() == Some(name))
        .unwrap_or_else(|| panic!("{name} not found in results"))["is_classic"]
        .as_bool()
        .unwrap()
}

#[tokio::test]
async fn search_mine_returns_only_owned_cocktails() {
    let (state, _pg, _redis) = test_state().await;
    let (token_a, _) = register(app_from(&state), "search-mine-a@example.com").await;
    let (token_b, _) = register(app_from(&state), "search-mine-b@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;

    create_personal_cocktail(app_from(&state), &token_a, "A's Drink", &[ingredient]).await;
    create_personal_cocktail(app_from(&state), &token_b, "B's Drink", &[ingredient]).await;

    let (status, body) = search(app_from(&state), &token_a, "scope=mine").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(names(&body["items"]), vec!["A's Drink"]);
}

#[tokio::test]
async fn search_org_returns_only_that_orgs_cocktails() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "search-org@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;
    let org_id = create_org(app_from(&state), &token, "Search Org Bar").await;

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({ "name": "Org Drink", "org_id": org_id, "ingredients": [ingredient_line(ingredient)] })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");
    create_personal_cocktail(app_from(&state), &token, "Personal Drink", &[ingredient]).await;

    let (status, body) = search(app_from(&state), &token, &format!("scope=org&org_id={org_id}")).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(names(&body["items"]), vec!["Org Drink"]);
}

#[tokio::test]
async fn search_filters_by_collection_id() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "search-collection@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;
    let org_id = create_org(app_from(&state), &token, "Search Collection Bar").await;

    let (status, menu_body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&token),
        Some(json!({ "name": "Summer Menu", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{menu_body:?}");
    let collection_id = menu_body["id"].as_str().unwrap().to_string();

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({
            "name": "In Menu",
            "org_id": org_id,
            "collection_id": collection_id,
            "ingredients": [ingredient_line(ingredient)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");

    // Same org, no collection -- must not show up when filtering by collection_id.
    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({ "name": "Not In Menu", "org_id": org_id, "ingredients": [ingredient_line(ingredient)] })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");

    let (status, body) = search(
        app_from(&state),
        &token,
        &format!("scope=org&org_id={org_id}&collection_id={collection_id}"),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(names(&body["items"]), vec!["In Menu"]);

    // Without the filter, both org cocktails show up.
    let (status, body) = search(app_from(&state), &token, &format!("scope=org&org_id={org_id}")).await;
    assert_eq!(status, StatusCode::OK);
    let mut all_names = names(&body["items"]);
    all_names.sort();
    assert_eq!(all_names, vec!["In Menu", "Not In Menu"]);
}

#[tokio::test]
async fn search_unassigned_only_returns_org_cocktails_with_no_collection() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "search-unassigned@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;
    let org_id = create_org(app_from(&state), &token, "Search Unassigned Bar").await;

    let (status, menu_body) = request(
        app_from(&state),
        Method::POST,
        &format!("/orgs/{org_id}/collections"),
        Some(&token),
        Some(json!({ "name": "Summer Menu", "description": null })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{menu_body:?}");
    let collection_id = menu_body["id"].as_str().unwrap().to_string();

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({
            "name": "In Menu",
            "org_id": org_id,
            "collection_id": collection_id,
            "ingredients": [ingredient_line(ingredient)],
        })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");

    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({ "name": "Unsorted One", "org_id": org_id, "ingredients": [ingredient_line(ingredient)] })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");

    // unassigned_only=true must exclude the menu-assigned cocktail, even
    // though `collection_id` itself isn't set on this request -- confirming
    // it's a distinct filter from "don't filter by collection," not an
    // alias for it.
    let (status, body) = search(
        app_from(&state),
        &token,
        &format!("scope=org&org_id={org_id}&unassigned_only=true"),
    )
    .await;
    assert_eq!(status, StatusCode::OK, "{body:?}");
    assert_eq!(names(&body["items"]), vec!["Unsorted One"]);
}

#[tokio::test]
async fn search_org_rejects_non_members() {
    let (state, _pg, _redis) = test_state().await;
    let (owner_token, _) = register(app_from(&state), "search-org-owner@example.com").await;
    let (outsider_token, _) = register(app_from(&state), "search-org-outsider@example.com").await;
    let org_id = create_org(app_from(&state), &owner_token, "Private Search Bar").await;

    let (status, _) = search(app_from(&state), &outsider_token, &format!("scope=org&org_id={org_id}")).await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn search_org_rejects_system_org() {
    let (state, _pg, _redis) = test_state().await;
    let (token, user_id) = register(app_from(&state), "search-system-org@example.com").await;
    let org_id = common::insert_org_with_member(&state.db_pool, user_id, "manager", "system").await;

    let (status, _) = search(app_from(&state), &token, &format!("scope=org&org_id={org_id}")).await;
    assert_eq!(status, StatusCode::FORBIDDEN);
}

#[tokio::test]
async fn search_all_includes_personal_org_and_system_org_without_special_casing() {
    let (state, _pg, _redis) = test_state().await;
    seeder::seed(&state.db_pool, &mut state.redis.clone()).await.unwrap();

    let (token, _) = register(app_from(&state), "search-all@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;
    let org_id = create_org(app_from(&state), &token, "All Scope Bar").await;

    create_personal_cocktail(app_from(&state), &token, "My Personal Drink", &[ingredient]).await;
    let (status, body) = request(
        app_from(&state),
        Method::POST,
        "/cocktails",
        Some(&token),
        Some(json!({ "name": "My Org Drink", "org_id": org_id, "ingredients": [ingredient_line(ingredient)] })),
    )
    .await;
    assert_eq!(status, StatusCode::CREATED, "{body:?}");

    let (status, body) = search(app_from(&state), &token, "scope=all").await;
    assert_eq!(status, StatusCode::OK);
    let found = names(&body["items"]);
    assert!(found.contains(&"My Personal Drink".to_string()));
    assert!(found.contains(&"My Org Drink".to_string()));
    assert!(found.contains(&"Old Fashioned".to_string()), "{found:?}");

    assert!(is_classic_by_name(&body["items"], "Old Fashioned"));
    assert!(!is_classic_by_name(&body["items"], "My Personal Drink"));
    assert!(!is_classic_by_name(&body["items"], "My Org Drink"));
}

#[tokio::test]
async fn ingredient_filter_is_hierarchy_aware() {
    let (state, _pg, _redis) = test_state().await;
    seeder::seed(&state.db_pool, &mut state.redis.clone()).await.unwrap();
    let (token, _) = register(app_from(&state), "search-hierarchy@example.com").await;

    let whiskey_id: uuid::Uuid = sqlx::query_scalar!("SELECT id FROM ingredients WHERE name = 'Whiskey'")
        .fetch_one(&state.db_pool)
        .await
        .unwrap();

    let (status, body) = search(app_from(&state), &token, &format!("scope=all&ingredient={whiskey_id}")).await;
    assert_eq!(status, StatusCode::OK);
    let found = names(&body["items"]);
    assert!(found.contains(&"Old Fashioned".to_string()), "{found:?}");
    assert!(found.contains(&"Manhattan".to_string()), "{found:?}");
    assert!(found.contains(&"Whiskey Sour".to_string()), "{found:?}");
    assert!(!found.contains(&"Margarita".to_string()), "{found:?}");
    assert!(!found.contains(&"Mojito".to_string()), "{found:?}");
}

#[tokio::test]
async fn must_include_requires_all_listed_ingredients() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "search-must-include@example.com").await;
    let lime = insert_ingredient(&state.db_pool).await;
    let mint = insert_ingredient(&state.db_pool).await;
    let unrelated = insert_ingredient(&state.db_pool).await;

    create_personal_cocktail(app_from(&state), &token, "Lime And Mint Drink", &[lime, mint]).await;
    create_personal_cocktail(app_from(&state), &token, "Just Lime Drink", &[lime]).await;

    let (status, body) = search(
        app_from(&state),
        &token,
        &format!("scope=mine&must_include={lime},{mint}"),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(names(&body["items"]), vec!["Lime And Mint Drink"]);

    // Requiring an ingredient nothing uses must return zero results.
    let (status, body) = search(
        app_from(&state),
        &token,
        &format!("scope=mine&must_include={lime},{unrelated}"),
    )
    .await;
    assert_eq!(status, StatusCode::OK);
    assert!(body["items"].as_array().unwrap().is_empty());
}

#[tokio::test]
async fn can_include_ranks_without_excluding() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "search-can-include@example.com").await;
    let lime = insert_ingredient(&state.db_pool).await;
    let other = insert_ingredient(&state.db_pool).await;

    create_personal_cocktail(app_from(&state), &token, "No Lime Drink", &[other]).await;
    create_personal_cocktail(app_from(&state), &token, "Lime Drink", &[lime]).await;

    let (status, body) = search(app_from(&state), &token, &format!("scope=mine&can_include={lime}")).await;
    assert_eq!(status, StatusCode::OK);
    let found = names(&body["items"]);
    // Both appear (preference, not requirement) -- but the matching one ranks first.
    assert_eq!(found.len(), 2);
    assert_eq!(found[0], "Lime Drink");
}

#[tokio::test]
async fn pagination_respects_page_size() {
    let (state, _pg, _redis) = test_state().await;
    let (token, _) = register(app_from(&state), "search-pagination@example.com").await;
    let ingredient = insert_ingredient(&state.db_pool).await;

    for i in 0..21 {
        create_personal_cocktail(app_from(&state), &token, &format!("Drink {i:02}"), &[ingredient]).await;
    }

    let (status, page1) = search(app_from(&state), &token, "scope=mine&page=1").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(page1["items"].as_array().unwrap().len(), 20);

    let (status, page2) = search(app_from(&state), &token, "scope=mine&page=2").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(page2["items"].as_array().unwrap().len(), 1);
}
