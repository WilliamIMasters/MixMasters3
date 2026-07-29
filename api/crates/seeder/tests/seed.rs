use testcontainers_modules::{
    postgres::Postgres,
    redis::Redis,
    testcontainers::{runners::AsyncRunner, ImageExt},
};

async fn test_state() -> (
    db::DbPool,
    redis::aio::ConnectionManager,
    testcontainers_modules::testcontainers::ContainerAsync<Postgres>,
    testcontainers_modules::testcontainers::ContainerAsync<Redis>,
) {
    // Pinned to match the production image (docker-compose.yml) -- gen_random_uuid()
    // requires Postgres 13+ and isn't available on testcontainers-modules' older default tag.
    let pg_container = Postgres::default().with_tag("16-alpine").start().await.unwrap();
    let pg_port = pg_container.get_host_port_ipv4(5432).await.unwrap();
    let pg_url = format!("postgres://postgres:postgres@127.0.0.1:{pg_port}/postgres");
    let pool = db::connect(&pg_url).await.unwrap();
    sqlx::migrate!("../../migrations").run(&pool).await.unwrap();

    let redis_container = Redis::default().start().await.unwrap();
    let redis_port = redis_container.get_host_port_ipv4(6379).await.unwrap();
    let redis_url = format!("redis://127.0.0.1:{redis_port}");
    let redis_conn = db::connect_redis(&redis_url).await.unwrap();

    (pool, redis_conn, pg_container, redis_container)
}

#[tokio::test]
async fn seeding_twice_produces_stable_row_counts() {
    let (pool, mut redis, _pg, _redis) = test_state().await;

    seeder::seed(&pool, &mut redis).await.unwrap();
    let ingredients_1: i64 = sqlx::query_scalar!("SELECT count(*) FROM ingredients")
        .fetch_one(&pool)
        .await
        .unwrap()
        .unwrap();
    let cocktails_1: i64 = sqlx::query_scalar!("SELECT count(*) FROM cocktails")
        .fetch_one(&pool)
        .await
        .unwrap()
        .unwrap();
    let lines_1: i64 = sqlx::query_scalar!("SELECT count(*) FROM cocktail_ingredients")
        .fetch_one(&pool)
        .await
        .unwrap()
        .unwrap();

    seeder::seed(&pool, &mut redis).await.unwrap();
    let ingredients_2: i64 = sqlx::query_scalar!("SELECT count(*) FROM ingredients")
        .fetch_one(&pool)
        .await
        .unwrap()
        .unwrap();
    let cocktails_2: i64 = sqlx::query_scalar!("SELECT count(*) FROM cocktails")
        .fetch_one(&pool)
        .await
        .unwrap()
        .unwrap();
    let lines_2: i64 = sqlx::query_scalar!("SELECT count(*) FROM cocktail_ingredients")
        .fetch_one(&pool)
        .await
        .unwrap()
        .unwrap();

    assert!(ingredients_1 > 0);
    assert!(cocktails_1 > 0);
    assert!(lines_1 > 0);
    assert_eq!(ingredients_1, ingredients_2);
    assert_eq!(cocktails_1, cocktails_2);
    assert_eq!(lines_1, lines_2);
}

#[tokio::test]
async fn system_org_has_no_invite_code_and_no_members() {
    let (pool, mut redis, _pg, _redis) = test_state().await;
    seeder::seed(&pool, &mut redis).await.unwrap();

    let org = db::orgs::find_by_id(&pool, db::seed_constants::MIX_MASTERS_CLASSICS_ORG_ID)
        .await
        .unwrap()
        .expect("system org should exist after seeding");
    assert_eq!(org.org_type, "system");
    assert!(org.invite_code.is_none());
    assert!(org.created_by.is_none());

    let member_count: i64 = sqlx::query_scalar!(
        "SELECT count(*) FROM org_members WHERE org_id = $1",
        db::seed_constants::MIX_MASTERS_CLASSICS_ORG_ID,
    )
    .fetch_one(&pool)
    .await
    .unwrap()
    .unwrap();
    assert_eq!(member_count, 0);
}

#[tokio::test]
async fn seeded_cocktails_have_null_owner_and_system_org_id() {
    let (pool, mut redis, _pg, _redis) = test_state().await;
    seeder::seed(&pool, &mut redis).await.unwrap();

    let rows: Vec<(Option<uuid::Uuid>, Option<uuid::Uuid>)> = sqlx::query_as(
        "SELECT owner_id, org_id FROM cocktails WHERE org_id = $1",
    )
    .bind(db::seed_constants::MIX_MASTERS_CLASSICS_ORG_ID)
    .fetch_all(&pool)
    .await
    .unwrap();

    assert!(!rows.is_empty());
    for (owner_id, org_id) in rows {
        assert!(owner_id.is_none());
        assert_eq!(org_id, Some(db::seed_constants::MIX_MASTERS_CLASSICS_ORG_ID));
    }
}
