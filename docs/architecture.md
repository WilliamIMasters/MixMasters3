# Architecture

## Overview

Two independently-verifiable layers connected by a generated contract:

```
Next.js UI → hooks/providers → generated API client → (HTTP/JSON) → Axum handlers → db crate (sqlx) → Postgres / Redis
```

No layer skips its neighbour. The frontend never talks to Postgres/Redis directly; the API never renders HTML.

---

## API (`api/`) — Rust Workspace

### `crates/api` — HTTP layer
- Axum routers, one module per resource (`cocktails`, `orgs`, `search`, `auth`, …)
- Handlers are thin: parse/validate input (via `serde` + `validator`), call into `db`, map results to HTTP responses
- Middleware: JWT auth extractor, org-membership/role extractor, request logging, rate limiting (Redis-backed)
- `utoipa` annotations on every handler/DTO — this crate is the single source of truth for the API contract

### `crates/db` — domain + data access
- sqlx models and typed query functions (`query_as!`), organized per aggregate (users, orgs, cocktails, ingredients, collections)
- Ingredient hierarchy resolution (recursive CTE) lives here, with a thin Redis caching wrapper
- All authorization *data lookups* (e.g. "does this user have supervisor+ in this org") live here; the *decision* (allow/deny) is made in `api` middleware
- Migrations (`sqlx migrate`) live in `api/migrations/`, owned by this crate's schema

### `crates/seeder` — provisioning
- Idempotent binary: upserts the Mix Masters Classics org (fixed UUID constant), the full ingredient tree, and its classic cocktail specs
- Safe to re-run — upserts by fixed IDs/natural keys, never duplicates
- Run via `cargo run -p seeder` locally or as a one-shot Docker Compose service

### Error Handling
- `db` functions return `Result<T, DbError>` (`thiserror`-based, typed variants: `NotFound`, `Conflict`, `Constraint`, …)
- `api` handlers map `DbError` → HTTP status + JSON error body; no raw sqlx/Postgres errors ever reach a client
- No `unwrap()`/`expect()` outside tests

---

## Frontend (`web/`) — Next.js

### `app/` — routes
- App Router, route groups per feature area (`(auth)`, `(app)/cocktails`, `(app)/search`, `(app)/orgs`, …)
- Server Components for initial data where it doesn't need offline/client interactivity; Client Components for forms, search-as-you-type, and anything touching Dexie

### `lib/` + hooks
- One hook per data need (`useCocktail`, `useOrgMembers`, `useIngredientSearch`), built on React Query wrapping the generated client
- Business logic (role gating, hierarchy display formatting, must/can-include query building) lives here — never inline in components

### `generated/`
- OpenAPI-generated TypeScript types + a typed fetch client, produced from the API's live `utoipa` spec
- Never hand-edited; regenerated via `npm run generate:api-types` and checked into version control so CI/Claude Code can diff contract drift

### `offline/`
- Dexie schema mirrors: ingredient tree, recently-viewed cocktails, the user's own + org cocktail lists
- Read-through cache: reads prefer network, fall back to Dexie when offline; writes always require connectivity and surface an explicit "you're offline" state — no write queue in v1
- Service worker (Workbox) handles asset caching for installability; data caching is handled explicitly via Dexie, not the SW cache

---

## State Management

- **Server state** (cocktails, orgs, search results): React Query, keyed by scope + filters
- **Local/UI state** (form state, filter selections, draft-in-progress): component state or a small client store (e.g. Zustand) — never global for things that are really server data
- Search filters and advanced must/can-include lists live in URL search params where practical, so results are shareable/bookmarkable

---

## Cocktail Creation — Speed Requirements

The #1 UX goal: a full spec creatable in under 60 seconds. Supporting decisions:
- Ingredient autocomplete reads from Dexie first (instant), reconciled against the server in the background
- Method/glassware/ice use quick-select chips, not free text
- Form persists draft state locally (so a refresh or interruption doesn't lose progress)
- Ingredient line items support a keyboard-only add flow (no required pointer interaction)

---

## Offline Behaviour (v1: view-only)

- Ingredient tree always available offline (Dexie)
- Recently viewed / own cocktails viewable offline (Dexie)
- Mutations (create/edit/delete, org actions) require connectivity — disabled with an explicit offline indicator, not a silent failure

---

## Contract Sync (Rust ↔ TypeScript)

1. `utoipa` generates `openapi.json` from the running/built API
2. `npm run generate:api-types` fetches that spec and regenerates `web/src/generated/`
3. A backend contract change that isn't reflected in the frontend fails at `tsc`, not at runtime — this is the primary mechanism keeping the two-language loop tight (see `docs/loop-engineering.md`)

---

## Testing Strategy

| Layer               | Test type                        | Location                          |
|---------------------|-----------------------------------|------------------------------------|
| `db` crate           | Unit + integration (real PG via `testcontainers`) | `api/crates/db/tests/`      |
| `api` handlers       | Integration (in-process Axum + test DB)            | `api/crates/api/tests/`     |
| Frontend hooks/lib   | Unit                               | `web/src/**/*.test.ts(x)`         |
| Screens/components   | Component tests (Testing Library)  | `web/src/**/*.test.tsx`           |
| Critical user flows  | E2E (Playwright, real API + DB)    | `web/e2e/`                        |

Never hit a real external service in tests; `testcontainers` provides ephemeral Postgres/Redis for integration tests on both sides.
