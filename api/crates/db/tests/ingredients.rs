use std::collections::HashSet;
use std::time::Instant;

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
async fn resolve_descendants_matches_a_hand_built_tree() {
    let (pool, mut redis, _pg, _redis) = test_state().await;

    let spirit = db::ingredients::upsert(&pool, "Spirit", "Spirit", None).await.unwrap();
    let whiskey = db::ingredients::upsert(&pool, "Whiskey", "Spirit", Some(spirit.id))
        .await
        .unwrap();
    let bourbon = db::ingredients::upsert(&pool, "Bourbon", "Spirit", Some(whiskey.id))
        .await
        .unwrap();
    let rye = db::ingredients::upsert(&pool, "Rye", "Spirit", Some(whiskey.id))
        .await
        .unwrap();
    // A sibling branch that must NOT show up when resolving Whiskey's descendants.
    let rum = db::ingredients::upsert(&pool, "Rum", "Spirit", Some(spirit.id))
        .await
        .unwrap();

    let resolved: HashSet<_> = db::ingredients::resolve_descendants(&pool, &mut redis, whiskey.id)
        .await
        .unwrap()
        .into_iter()
        .collect();

    let expected: HashSet<_> = [whiskey.id, bourbon.id, rye.id].into_iter().collect();
    assert_eq!(resolved, expected);
    assert!(!resolved.contains(&rum.id));
    assert!(!resolved.contains(&spirit.id));
}

#[tokio::test]
async fn cached_lookups_stay_well_under_the_200ms_budget() {
    let (pool, mut redis, _pg, _redis) = test_state().await;

    let spirit = db::ingredients::upsert(&pool, "Spirit", "Spirit", None).await.unwrap();
    let whiskey = db::ingredients::upsert(&pool, "Whiskey", "Spirit", Some(spirit.id))
        .await
        .unwrap();
    db::ingredients::upsert(&pool, "Bourbon", "Spirit", Some(whiskey.id))
        .await
        .unwrap();

    // First call populates the cache.
    db::ingredients::resolve_descendants(&pool, &mut redis, whiskey.id)
        .await
        .unwrap();

    let iterations = 100;
    let start = Instant::now();
    for _ in 0..iterations {
        db::ingredients::resolve_descendants(&pool, &mut redis, whiskey.id)
            .await
            .unwrap();
    }
    let elapsed = start.elapsed();
    let avg = elapsed / iterations;

    assert!(
        avg.as_millis() < 200,
        "average cached lookup took {avg:?}, expected well under 200ms"
    );
}
