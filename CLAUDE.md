# Cocktail Spec App — Claude Code Context

A self-hosted web app (installable as a PWA) for creating, managing, and searching cocktail specs. Organisations (bars/venues) manage shared menus; users also keep a personal spec library. The #1 UX requirement is **speed of cocktail creation** (< 60 seconds for a full spec).

Ships with a seeded reference org, **Mix Masters Classics**, providing a baseline library of classic cocktails and a full ingredient catalog out of the box.

---

## Stack

| Layer      | Choice                                                              |
|------------|----------------------------------------------------------------------|
| Frontend   | Next.js (App Router) + TypeScript, Tailwind + shadcn/ui, PWA        |
| Offline    | Dexie.js (IndexedDB) — view-only cache                              |
| API        | Rust + Axum + sqlx (compile-time checked queries)                   |
| Database   | PostgreSQL                                                           |
| Cache      | Redis (sessions, hierarchy resolution cache, rate limiting)         |
| Auth       | Rolled in Rust — argon2id + JWT access/refresh, Redis revocation    |
| Contract   | `utoipa` (OpenAPI from Axum) → generated TS client for the frontend |
| Repo       | Monorepo (`api/`, `web/`, `docs/`)                                   |
| Deploy     | Single `docker-compose.yml` (api + web + postgres + redis)          |

See `docs/architecture.md` for layer responsibilities, `docs/data-model.md` for schema, and `docs/loop-engineering.md` for the verification protocol Claude Code should follow on every change.

---

## Commands

```bash
# --- Full stack (self-hosted) ---
docker compose up -d --build          # bring up postgres, redis, api, web
docker compose run --build --rm seeder # run the one-off seeder (Mix Masters Classics + ingredients) -- always --build: this service is profile-gated so `up --build` never rebuilds it, and `run` alone silently reuses a stale image
docker compose down

# --- API (Rust workspace, from /api) ---
cargo check
cargo clippy --all-targets -- -D warnings
cargo test                            # integration tests spin up Postgres via testcontainers
sqlx migrate run                      # apply migrations
sqlx migrate add <name>               # new migration
cargo run -p api                      # run API locally against local Postgres/Redis
cargo run -p seeder                   # run seeder locally

# --- Web (Next.js, from /web) ---
npm run dev
npm run build
npm run typecheck                     # tsc --noEmit
npm run lint
npm run test                          # vitest
npm run test:e2e                      # playwright, against a real running API

# --- Contract sync ---
npm run generate:api-types            # regenerate TS client from the API's OpenAPI spec
```

---

## Architecture

```
/
├── api/
│   ├── crates/
│   │   ├── api/            # Axum HTTP server: routes, handlers, middleware
│   │   ├── db/             # sqlx models, queries, migrations, domain logic
│   │   └── seeder/         # Mix Masters Classics + ingredient tree seeding binary
│   └── migrations/
├── web/
│   └── src/
│       ├── app/             # Next.js App Router routes
│       ├── components/
│       ├── lib/
│       ├── generated/       # OpenAPI-generated types + client (do not hand-edit)
│       └── offline/         # Dexie schema + sync logic
├── docs/                    # architecture, data model, product requirements, loop protocol
└── .claude/skills/          # rust-api, nextjs-frontend pattern guides
```

Strict layering on both sides: **UI → hooks/providers → API client → Rust API → repository (db crate) → Postgres/Redis**. No layer skips its neighbour.

---

## Key Domain Concepts

### Org Roles
Per `org_members.role`:
- `bartender` — view only
- `supervisor` — create / edit / delete cocktails, manage collections
- `manager` — supervisor + manage members and roles

A user can belong to multiple orgs with independent roles in each.

### Org Types
`orgs.org_type` is `'standard'` or `'system'`. Exactly one system org exists: **Mix Masters Classics**, provisioned by the seeder at a fixed, well-known ID. System orgs are never invite-joinable and never writable through normal API mutation paths — enforce this as one general rule (`org_type != 'system'`), not by comparing against the ID.

### Ingredient Hierarchy
Ingredients form a parent→child tree (`parent_id` self-reference), e.g. Spirit → Whiskey → Bourbon → Jack Daniel's. Searching "Whiskey" must match all descendants. Resolve via a recursive CTE in Postgres; cache resolved descendant sets in Redis to hit the < 200ms autocomplete target. Admin/seeder-managed only — users and orgs cannot add ingredients.

### Search Modes
Three scopes: **My Specs**, **Org Specs**, **All**. `All` naturally includes Mix Masters Classics alongside personal and org specs — no special fallback logic needed. Advanced ingredient search supports **must include** / **can include**, both hierarchy-aware.

---

## Coding Conventions

**Rust (`api/`)**
- Handlers stay thin — delegate to the `db` crate for all data access; never write raw SQL outside `db`
- All queries via `sqlx::query!`/`query_as!` macros for compile-time checking against the real schema
- Authorization checks (role, org_type) live in a shared middleware/extractor, not duplicated per-handler
- No `unwrap()`/`expect()` outside tests — propagate typed errors via `thiserror`

**TypeScript (`web/`)**
- Never call the API client directly from components — go through a hook/provider layer
- Never hand-edit files under `src/generated/` — regenerate them
- All async data via React Query (or equivalent) with explicit loading/error UI states
- Business logic (hierarchy display, permission gating) belongs in hooks/lib, not JSX

**General**
- Name files with kebab-case (TS) / snake_case (Rust)
- No `console.log` / no ad-hoc Rust `println!` — use structured logging
- Every repository (db crate) function gets a unit/integration test; every screen gets at least a smoke test

---

## Performance Rules (Critical)

- Cocktail creation completable in **under 60 seconds** for a typical spec
- Ingredient autocomplete responds in **< 200ms** — Dexie cache client-side, Redis-backed hierarchy resolution server-side
- Paginate all list views — max 20 items per page
- Avoid unnecessary re-renders/re-fetches — scope data hooks tightly

---

## Loop Engineering

Every feature change follows the protocol in `docs/loop-engineering.md`: read the spec's acceptance criteria → write/update tests → implement → run the full verification chain → fix until clean → report. Do not consider a feature done because it compiles; it's done when its acceptance criteria pass.

---

## What Claude Gets Wrong (Avoid These)

- Don't write SQL outside the `db` crate, and don't bypass `sqlx`'s compile-time macros with raw string queries
- Don't hand-edit anything under `web/src/generated/` — regenerate via `npm run generate:api-types`
- Don't special-case Mix Masters Classics by comparing org IDs — use the `org_type` check
- Don't implement fallback/merge logic for classics into My Specs or Org Specs — it only ever surfaces in the `All` scope
- Don't resolve ingredient hierarchy client-side beyond reading the cached result — resolution logic belongs server-side
- Don't build offline write/sync support — offline is view-only in v1
- Don't skip the Playwright acceptance scenario for a feature just because unit tests pass
