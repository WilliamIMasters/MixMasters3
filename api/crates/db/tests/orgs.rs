use testcontainers_modules::{
    postgres::Postgres,
    redis::Redis,
    testcontainers::{runners::AsyncRunner, ImageExt},
};

async fn test_state() -> (
    db::DbPool,
    testcontainers_modules::testcontainers::ContainerAsync<Postgres>,
    testcontainers_modules::testcontainers::ContainerAsync<Redis>,
) {
    let pg_container = Postgres::default().with_tag("16-alpine").start().await.unwrap();
    let pg_port = pg_container.get_host_port_ipv4(5432).await.unwrap();
    let pg_url = format!("postgres://postgres:postgres@127.0.0.1:{pg_port}/postgres");
    let pool = db::connect(&pg_url).await.unwrap();
    sqlx::migrate!("../../migrations").run(&pool).await.unwrap();

    let redis_container = Redis::default().start().await.unwrap();

    (pool, pg_container, redis_container)
}

async fn make_user(pool: &db::DbPool, tag: &str) -> db::users::User {
    db::users::create(
        pool,
        &format!("{tag}@example.com"),
        tag,
        "not-a-real-hash",
    )
    .await
    .unwrap()
}

#[tokio::test]
async fn create_sets_owner_to_creator() {
    let (pool, _pg, _redis) = test_state().await;
    let creator = make_user(&pool, "creator").await;

    let org = db::orgs::create(&pool, "Test Bar", None, creator.id).await.unwrap();

    assert_eq!(org.owner_id, Some(creator.id));
    assert_eq!(org.created_by, Some(creator.id));
    assert!(org.is_owner(creator.id));
}

#[tokio::test]
async fn transfer_owner_updates_owner_id() {
    let (pool, _pg, _redis) = test_state().await;
    let creator = make_user(&pool, "creator").await;
    let successor = make_user(&pool, "successor").await;

    let org = db::orgs::create(&pool, "Test Bar", None, creator.id).await.unwrap();
    assert!(org.is_owner(creator.id));

    let updated = db::orgs::transfer_owner(&pool, org.id, successor.id).await.unwrap();

    assert!(updated.is_owner(successor.id));
    assert!(!updated.is_owner(creator.id));

    let refetched = db::orgs::find_by_id(&pool, org.id).await.unwrap().unwrap();
    assert!(refetched.is_owner(successor.id));
}

#[tokio::test]
async fn transfer_owner_on_missing_org_returns_not_found() {
    let (pool, _pg, _redis) = test_state().await;
    let successor = make_user(&pool, "successor").await;

    let result = db::orgs::transfer_owner(&pool, uuid::Uuid::new_v4(), successor.id).await;

    assert!(matches!(result, Err(db::error::DbError::NotFound)));
}

#[tokio::test]
async fn counts_reflect_members_and_menus() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let member = make_user(&pool, "member").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();
    // `orgs::create` alone doesn't add an org_members row for the owner --
    // that's composed at the handler layer (see `create_org`), so tests must
    // do the same to get a realistic org.
    db::org_members::create(&pool, org.id, owner.id, "manager").await.unwrap();
    db::org_members::create(&pool, org.id, member.id, "bartender").await.unwrap();
    db::collections::create(&pool, org.id, "Classics", None, owner.id).await.unwrap();
    db::collections::create(&pool, org.id, "Seasonal", None, owner.id).await.unwrap();

    let counts = db::orgs::counts(&pool, org.id).await.unwrap();

    // owner's own membership row (created alongside the org) + the extra member.
    assert_eq!(counts.member_count, 2);
    assert_eq!(counts.menu_count, 2);
}

#[tokio::test]
async fn list_summary_for_user_includes_role_and_counts_per_org() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let bartender = make_user(&pool, "bartender").await;

    let org_a = db::orgs::create(&pool, "Bar A", None, owner.id).await.unwrap();
    let org_b = db::orgs::create(&pool, "Bar B", None, owner.id).await.unwrap();
    db::org_members::create(&pool, org_a.id, owner.id, "manager").await.unwrap();
    db::org_members::create(&pool, org_b.id, owner.id, "manager").await.unwrap();
    db::org_members::create(&pool, org_a.id, bartender.id, "bartender")
        .await
        .unwrap();
    db::collections::create(&pool, org_a.id, "Classics", None, owner.id)
        .await
        .unwrap();

    let owner_summaries = db::orgs::list_summary_for_user(&pool, owner.id).await.unwrap();
    assert_eq!(owner_summaries.len(), 2);
    let bar_a = owner_summaries.iter().find(|s| s.org_id == org_a.id).unwrap();
    assert_eq!(bar_a.role, "manager");
    assert_eq!(bar_a.member_count, 2);
    assert_eq!(bar_a.menu_count, 1);
    let bar_b = owner_summaries.iter().find(|s| s.org_id == org_b.id).unwrap();
    assert_eq!(bar_b.member_count, 1);
    assert_eq!(bar_b.menu_count, 0);

    // A bartender only invited into Bar A sees just that one org.
    let bartender_summaries = db::orgs::list_summary_for_user(&pool, bartender.id).await.unwrap();
    assert_eq!(bartender_summaries.len(), 1);
    assert_eq!(bartender_summaries[0].org_id, org_a.id);
    assert_eq!(bartender_summaries[0].role, "bartender");
}
