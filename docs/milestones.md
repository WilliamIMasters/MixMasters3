# Build Milestones

A working checklist for driving development with Claude Code. Work through these in order — each is scoped to fit in one plan-mode review + one verification loop. Don't start a milestone until the previous one's acceptance criteria are green and committed.

**Pattern for every milestone:**
1. `claude --permission-mode plan` (or `Shift+Tab` mid-session) — paste the **Plan prompt**, review before anything touches disk
2. Approve, let it implement
3. Paste the **Loop prompt** to drive it to green automatically
4. Check the acceptance criteria yourself, then commit

---

## 0. Project Scaffolding

**Goal:** Empty-but-real, buildable skeleton — no business logic yet.

**Key requirements**
- Cargo workspace: `crates/api`, `crates/db`, `crates/seeder` (per `architecture.md`)
- Next.js App Router project, Tailwind + shadcn/ui installed
- Dockerfiles for `api` (multi-stage, with a `seeder` build target) and `web`, matching `docker-compose.yml`
- `docker compose up -d --build` succeeds with healthy containers

**Acceptance criteria**
- [ ] `docker compose up -d --build` — all services healthy
- [ ] `cargo check` passes (empty crates)
- [ ] `npm run typecheck` passes (empty app)

**Plan prompt**
```
Read CLAUDE.md and docs/architecture.md. Plan Phase 0: the Cargo workspace
(api, db, seeder crates) and the Next.js app, matching the structure in
CLAUDE.md exactly. Include the Dockerfiles referenced in docker-compose.yml
(including the seeder build target). No business logic — just a real,
buildable skeleton on both sides.
```

**Loop prompt**
```
use a workflow to run docker compose up -d --build, cargo check, and
npm run typecheck, and keep fixing issues until all three pass or two
rounds in a row make no progress
```

---

## 1. Database Schema & Migrations

**Goal:** Full Postgres schema live via `sqlx migrate`.

**Key requirements**
- All tables from `data-model.md`: `users`, `orgs` (with `org_type`), `org_members`, `ingredients`, `cocktails`, `cocktail_ingredients`, `collections`
- `CHECK` constraint enforcing `cocktails.owner_id` XOR `org_id`
- `MIX_MASTERS_CLASSICS_ORG_ID` seed constant defined in `db::seed_constants`
- `sqlx migrate add` per logical change — no hand-edited migration files after the fact

**Acceptance criteria**
- [ ] `sqlx migrate run` applies cleanly on a fresh database
- [ ] `cargo sqlx prepare` succeeds
- [ ] Schema matches `data-model.md` exactly (spot-check column types/constraints)

**Plan prompt**
```
Read docs/data-model.md. Plan the migrations to create the full schema:
users, orgs (with org_type enum 'standard'|'system'), org_members,
ingredients (self-referencing parent_id), cocktails (with the owner_id/org_id
CHECK constraint), cocktail_ingredients, collections. Define
MIX_MASTERS_CLASSICS_ORG_ID as a fixed constant in db::seed_constants.
```

**Loop prompt**
```
use a workflow to run sqlx migrate run against a fresh test database and
cargo sqlx prepare, and keep fixing until both succeed
```

---

## 2. Authentication

**Goal:** Register / login / refresh / logout, fully self-contained in Rust.

**Key requirements** (per `data-model.md` and the `rust-api` skill)
- argon2id password hashing
- Short-lived JWT access token (~15 min)
- Opaque refresh token, hashed, stored in Redis with matching TTL, rotated on every use
- Logout/revocation is an immediate Redis delete, not a wait-for-expiry

**Acceptance criteria**
- [ ] Integration tests: register, login, refresh (rotation), logout, revoked-token rejection
- [ ] No plaintext password or raw token ever appears in logs
- [ ] `cargo clippy` clean

**Plan prompt**
```
Read docs/data-model.md and .claude/skills/rust-api/SKILL.md. Plan the auth
system: register/login/refresh/logout endpoints, argon2id hashing, JWT
access tokens, and rotating refresh tokens hashed in Redis with TTL-based
revocation.
```

**Loop prompt**
```
use a workflow to run cargo check, cargo clippy --all-targets -- -D warnings,
and cargo test for the auth module, and keep fixing until all pass
```

---

## 3. Core Cocktail CRUD + Role Authorization

**Goal:** Full CRUD for cocktails/orgs/collections with the role matrix enforced centrally.

**Key requirements**
- Endpoints for orgs, org_members, cocktails, cocktail_ingredients, collections
- One shared authorization extractor (bartender/supervisor/manager), not per-handler checks
- System-org write protection (`org_type != 'system'`) checked *before* role logic, everywhere
- Errors mapped through `ApiError` — no raw sqlx/Postgres errors reach a client

**Acceptance criteria**
- [ ] Role matrix from `data-model.md` fully tested (each role × each mutation)
- [ ] A test asserts every mutation endpoint rejects `org_type = 'system'` regardless of role
- [ ] `cargo test` green, `cargo clippy` clean

**Plan prompt**
```
Read docs/data-model.md and .claude/skills/rust-api/SKILL.md. Plan CRUD
endpoints for orgs, org_members, cocktails, cocktail_ingredients, and
collections, with one shared role-authorization extractor and a separate,
earlier system-org write guard.
```

**Loop prompt**
```
use a workflow to run cargo check, cargo clippy --all-targets -- -D warnings,
and cargo test, and keep fixing until all pass or two rounds in a row make
no progress
```

---

## 4. Seeder — Mix Masters Classics

**Goal:** Idempotent provisioning of the system org, ingredient tree, and classic specs.

**Key requirements**
- Upserts keyed on fixed IDs/natural keys — running twice is a no-op
- Only code path permitted to write `org_type = 'system'` rows
- Runnable via `cargo run -p seeder` and `docker compose run --rm seeder`

**Acceptance criteria**
- [ ] Running the seeder twice produces zero duplicate rows
- [ ] Mix Masters Classics org has no `org_members` rows and no `invite_code`
- [ ] Seeded cocktails have `owner_id = NULL`, `org_id = MIX_MASTERS_CLASSICS_ORG_ID`

**Plan prompt**
```
Read docs/product-requirements.md (Mix Masters Classics) and
.claude/skills/rust-api/SKILL.md. Plan the seeder crate: idempotent upserts
for the system org, a representative ingredient tree, and a starter set of
classic cocktails with their ingredients.
```

**Loop prompt**
```
use a workflow to run the seeder twice against a fresh test database and
verify row counts don't change on the second run, fixing until that holds
```

---

## 5. Search

**Goal:** Three scopes, standard filters, hierarchy-aware advanced search.

**Key requirements**
- My Specs / Org Specs / All scopes (per `data-model.md`)
- Standard filters: name, glassware, method, tag, ingredient
- Advanced must-include / can-include, resolved via recursive CTE + Redis-cached descendant sets
- Pagination, max 20/page

**Acceptance criteria**
- [ ] Searching "Whiskey" returns cocktails containing Bourbon, Scotch, etc.
- [ ] `All` scope includes Mix Masters Classics without any special-case code
- [ ] Integration test asserts hierarchy resolution matches a hand-built expected set
- [ ] Basic load test confirms cached hierarchy lookups stay well under 200ms

**Plan prompt**
```
Read docs/data-model.md (Search Modes section). Plan the search endpoint:
three scopes, standard filters, and must/can-include advanced search using
a recursive CTE for hierarchy resolution with a Redis-cached descendant set.
```

**Loop prompt**
```
use a workflow to run cargo test for the search module and keep fixing
until it passes, including the hierarchy-resolution test cases
```

---

## 6. Contract Sync (OpenAPI → TypeScript)

**Goal:** A backend contract change becomes a frontend build failure, not a runtime surprise.

**Key requirements**
- `utoipa` annotations on every handler/DTO from milestones 2–5
- `npm run generate:api-types` produces `web/src/generated/`
- Generated client checked into version control

**Acceptance criteria**
- [ ] `npm run generate:api-types && npm run typecheck` passes against the real running API
- [ ] Deliberately breaking a DTO field name causes a `tsc` failure at the right call site (sanity check, then revert)

**Plan prompt**
```
Read docs/architecture.md (Contract Sync section). Plan adding utoipa
annotations to every existing handler/DTO and wiring up
npm run generate:api-types to produce web/src/generated/.
```

**Loop prompt**
```
use a workflow to run npm run generate:api-types followed by
npm run typecheck, and keep fixing until both pass
```

---

## 7. Frontend — Auth & Shell

**Goal:** Login/register/logout, protected routes, org switcher, role-gated UI primitives.

**Key requirements**
- React Query wrapping the generated client, one hook per data need
- Role-gated components (a bartender never sees an edit/delete control)
- Org switcher for multi-org users

**Acceptance criteria**
- [ ] Component tests assert role-gated UI per role
- [ ] `npm run test` and `npm run lint` clean

**Plan prompt**
```
Read docs/architecture.md and .claude/skills/nextjs-frontend/SKILL.md.
Plan the auth screens, protected route layout, org switcher, and
role-gated UI primitives (hooks + components).
```

**Loop prompt**
```
use a workflow to run npm run typecheck, npm run lint, and npm run test,
and keep fixing until all three pass
```

---

## 8. Frontend — Cocktail Creation Flow

**Goal:** The speed-critical flow — < 60 seconds for a full spec.

**Key requirements**
- Quick-select chips for method/glassware/ice
- Keyboard-only ingredient add flow, autocomplete backed by Dexie (instant) reconciled against the server
- Draft persistence so an interruption doesn't lose progress

**Acceptance criteria**
- [ ] Playwright scenario scripts the full flow and asserts completion under 60 seconds
- [ ] Playwright asserts autocomplete results render under 200ms

**Plan prompt**
```
Read docs/architecture.md (Cocktail Creation — Speed Requirements) and
.claude/skills/nextjs-frontend/SKILL.md. Plan the create-cocktail screen:
chip selectors, keyboard-only ingredient entry with Dexie-backed
autocomplete, and local draft persistence.
```

**Loop prompt**
```
use a workflow to run npm run typecheck and npm run test, then start the
full stack and run npm run test:e2e for the create-cocktail speed scenario,
and keep fixing until it passes
```

---

## 9. Frontend — Search & Browse

**Goal:** Three-scope search UI with the Classic badge for Mix Masters results.

**Key requirements**
- Scope switcher (My Specs / Org Specs / All), filters reflected in URL params
- Advanced must/can-include ingredient picker
- "Classic" badge on any result from the system org
- Pagination (max 20/page)

**Acceptance criteria**
- [ ] E2E test: searching in `All` scope surfaces a Mix Masters Classics result with the badge visible
- [ ] E2E test: the same search in `My Specs`/`Org Specs` does not surface it

**Plan prompt**
```
Read docs/product-requirements.md (Search, Mix Masters Classics) and
.claude/skills/nextjs-frontend/SKILL.md. Plan the search/browse screen:
scope switcher, standard filters, must/can-include picker, pagination,
and the Classic badge.
```

**Loop prompt**
```
use a workflow to run npm run typecheck, npm run test, and npm run test:e2e
for the search scenarios, and keep fixing until all pass
```

---

## 10. Offline (Dexie) + PWA

**Goal:** View-only offline, installable PWA.

**Key requirements**
- Dexie schema: ingredient tree, recently-viewed/own cocktails
- Read-through cache (network first, Dexie fallback)
- Writes disabled offline with an explicit banner — no write queue
- Workbox service worker for asset caching/installability

**Acceptance criteria**
- [ ] Playwright test with network disabled: cached cocktail view renders, ingredient autocomplete still works
- [ ] Playwright test with network disabled: create/edit controls show the offline state and are disabled
- [ ] Lighthouse (or equivalent) confirms installability

**Plan prompt**
```
Read docs/architecture.md (Offline Behaviour) and
.claude/skills/nextjs-frontend/SKILL.md. Plan the Dexie schema, the
read-through cache logic, the offline write-disabled state, and the
Workbox service worker setup.
```

**Loop prompt**
```
use a workflow to run npm run test:e2e for the offline scenarios (network
disabled) and keep fixing until they pass
```

---

## 11. Self-Host Hardening

**Goal:** A stranger can clone the repo and have a working instance in minutes.

**Key requirements**
- `.env.example` covers every required variable
- Health checks on all services in `docker-compose.yml`
- `README.md` quick start is accurate end-to-end

**Acceptance criteria**
- [ ] Fresh clone → `cp .env.example .env` (real values) → `docker compose up -d --build` → `docker compose run --rm seeder` → app reachable and functional, following only `README.md`
- [ ] No manual steps outside what's documented

**Plan prompt**
```
Read README.md and docker-compose.yml. Verify the self-host quick start
works exactly as documented on a completely fresh clone, and fix anything
that doesn't.
```

**Loop prompt**
```
use a workflow to run through the README quick start steps on a fresh
checkout and keep fixing until the app is fully reachable and functional
```
