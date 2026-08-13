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
    db::users::create(pool, &format!("{tag}@example.com"), tag, "not-a-real-hash")
        .await
        .unwrap()
}

#[tokio::test]
async fn create_then_list_pending_for_user_and_org() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();

    let invite = db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();
    assert_eq!(invite.status, "pending");

    let for_user = db::org_invites::list_pending_for_user(&pool, invitee.id)
        .await
        .unwrap();
    assert_eq!(for_user.len(), 1);
    assert_eq!(for_user[0].org_id, org.id);
    assert_eq!(for_user[0].org_name, "Test Bar");
    assert_eq!(for_user[0].invited_by_username, "owner");

    let for_org = db::org_invites::list_pending_for_org(&pool, org.id, 1).await.unwrap();
    assert_eq!(for_org.len(), 1);
    assert_eq!(for_org[0].invited_user_id, invitee.id);
    assert_eq!(for_org[0].invited_username, "invitee");
}

#[tokio::test]
async fn duplicate_pending_invite_conflicts() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();

    db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();
    let result = db::org_invites::create(&pool, org.id, invitee.id, owner.id).await;

    assert!(matches!(result, Err(db::error::DbError::Conflict(_))));
}

#[tokio::test]
async fn accept_marks_accepted_and_creates_membership() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();
    let invite = db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();

    let member = db::org_invites::accept(&pool, invite.id).await.unwrap();
    assert_eq!(member.org_id, org.id);
    assert_eq!(member.user_id, invitee.id);
    assert_eq!(member.role, "bartender");

    let refetched = db::org_invites::find_by_id(&pool, invite.id).await.unwrap().unwrap();
    assert_eq!(refetched.status, "accepted");
    assert!(refetched.responded_at.is_some());

    let membership = db::org_members::find(&pool, org.id, invitee.id).await.unwrap();
    assert!(membership.is_some());
}

#[tokio::test]
async fn accept_twice_fails_with_conflict() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();
    let invite = db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();

    db::org_invites::accept(&pool, invite.id).await.unwrap();
    let second = db::org_invites::accept(&pool, invite.id).await;

    assert!(matches!(second, Err(db::error::DbError::Conflict(_))));
}

#[tokio::test]
async fn decline_marks_declined_and_creates_no_membership() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();
    let invite = db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();

    let declined = db::org_invites::decline(&pool, invite.id).await.unwrap();
    assert_eq!(declined.status, "declined");
    assert!(declined.responded_at.is_some());

    let membership = db::org_members::find(&pool, org.id, invitee.id).await.unwrap();
    assert!(membership.is_none());
}

#[tokio::test]
async fn decline_already_actioned_invite_fails_with_conflict() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();
    let invite = db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();

    db::org_invites::decline(&pool, invite.id).await.unwrap();
    let second = db::org_invites::decline(&pool, invite.id).await;

    assert!(matches!(second, Err(db::error::DbError::Conflict(_))));
}

#[tokio::test]
async fn new_pending_invite_allowed_after_prior_one_resolved() {
    let (pool, _pg, _redis) = test_state().await;
    let owner = make_user(&pool, "owner").await;
    let invitee = make_user(&pool, "invitee").await;
    let org = db::orgs::create(&pool, "Test Bar", None, owner.id).await.unwrap();

    let first = db::org_invites::create(&pool, org.id, invitee.id, owner.id)
        .await
        .unwrap();
    db::org_invites::decline(&pool, first.id).await.unwrap();

    // The partial unique index only blocks a *second pending* invite -- once
    // the first is resolved, re-inviting the same user must succeed.
    let second = db::org_invites::create(&pool, org.id, invitee.id, owner.id).await;
    assert!(second.is_ok());
}
