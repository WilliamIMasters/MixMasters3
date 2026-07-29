---
name: rust-api
description: Use when writing or modifying anything under api/ — Axum handlers, sqlx queries/migrations, auth (JWT/argon2), Redis caching, or the seeder. Trigger on any Rust file change in the api workspace, new endpoints, schema changes, or authorization logic touching orgs/roles.
---

# Rust API Patterns (Axum + sqlx + Postgres + Redis)

## Layering
`api` crate (HTTP) → `db` crate (data/domain) → Postgres/Redis. Handlers never write SQL. Handlers never own business rules like "can this role edit this cocktail" — that's a shared extractor/middleware, reused across every mutation route.

## sqlx
- Always use `query!`/`query_as!` macros, never `sqlx::query(&format!(...))` — string-built queries lose compile-time checking, which is the entire point of this stack choice.
- Run `cargo sqlx prepare` after adding/changing queries so CI/offline builds don't need a live DB.
- New schema changes go through `sqlx migrate add <name>`, never hand-edited SQL files after the fact — migrations are append-only.

## Authorization pattern
```rust
// One extractor, reused everywhere a role check is needed
async fn require_role(
    State(pool): State<PgPool>,
    Path(org_id): Path<Uuid>,
    claims: JwtClaims,
    min_role: Role,
) -> Result<OrgContext, ApiError> {
    let membership = db::orgs::get_membership(&pool, org_id, claims.user_id).await?;
    if membership.role < min_role {
        return Err(ApiError::Forbidden);
    }
    Ok(OrgContext { org_id, role: membership.role })
}
```
System-org protection is a *separate*, even earlier check — reject any mutation where `org_type == 'system'` before role logic even runs. Never gate this on comparing `org_id` against the known Mix Masters Classics constant; check the `org_type` column.

## Auth
- Passwords: argon2id via the `argon2` crate, never a faster hash.
- Access tokens: short-lived JWT (~15 min), stateless, no DB lookup needed to validate.
- Refresh tokens: opaque random token, hashed before storing in Redis with matching TTL, rotated on every use (old token invalidated when a new one issues) — this is what makes logout/revocation instant.

## Error handling
- `db` functions return `Result<T, DbError>` (`thiserror` enum: `NotFound`, `Conflict`, `Forbidden`, `Constraint(String)`, `Unexpected(...)`)
- `api` implements `IntoResponse` for a top-level `ApiError` that wraps `DbError` plus request-layer errors (`Unauthorized`, `Validation`) — one mapping point, not scattered `match`es
- Never let a raw `sqlx::Error` or Postgres constraint message reach a client response

## Seeder
- Every insert is an upsert keyed on a fixed constant (org ID, ingredient natural names, cocktail names within the system org) — running the seeder twice must be a no-op the second time.
- The seeder is the *only* code path permitted to write rows with `org_id = MIX_MASTERS_CLASSICS_ORG_ID` or `owner_id IS NULL AND org_type = 'system'`. Don't build an admin API for this in v1.

## Testing
- Integration tests spin up a real Postgres via `testcontainers` — never mock the DB for `db` crate tests, the whole value of sqlx's checking is testing against a real schema.
- Test the authorization extractor directly (role matrix: bartender/supervisor/manager × each mutation) rather than only indirectly through handler tests.
