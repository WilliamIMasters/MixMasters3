# Milestone 9 — Frontend: Search & Browse

## Context

Three-scope cocktail search (My Specs / Org Specs / All) with standard filters, an advanced must/can-include ingredient picker, pagination, and a "Classic" badge for Mix Masters Classics results (`docs/product-requirements.md` §3 "Search", §5 "Mix Masters Classics"). The backend `GET /cocktails` (`search_cocktails`) is fully built and tested — request/response shapes, hierarchy-aware filtering, pagination, and scope authorization all already work (`api/crates/api/tests/search.rs` has exhaustive coverage). But `CocktailResponse` currently exposes only a bare `org_id`, no `org_type`/`is_classic` signal — so today the *only* way a frontend could badge a Classics result is by hardcoding the system-org UUID and comparing `org_id` against it, which directly violates CLAUDE.md's rule ("Don't special-case Mix Masters Classics by comparing org IDs — use the `org_type` check").

**Resolved with you already**: add a small backend prerequisite — a server-computed `is_classic: bool` field on `CocktailResponse`, derived from `orgs.org_type = 'system'` (the existing convention, per `Org::is_system()`/`authz::ensure_not_system_org`), not a UUID comparison. Same "small backend addition first" pattern as milestone 7 (`GET /orgs/mine` + CORS) and milestone 8 (`GET /ingredients`).

**Also new territory this milestone establishes**: this is the first screen in the app using URL search params for filter state (mandated by `.claude/skills/nextjs-frontend/SKILL.md`'s "Search UI" section — no existing precedent to follow, so this plan defines the convention), and the first `badge`/multi-select UI primitives.

**Note on subagent tooling**: while researching this plan, the Plan subagent reported that some tool output it received contained embedded text disguised as system/plan-mode instructions (directing it to tools it doesn't have access to). It correctly ignored this and only returned the requested plan text — flagging here per policy since it's a prompt-injection signal in this session's tool-output path, not something either of us wrote.

## Design decisions

- **`is_classic` computed server-side via a correlated subquery against `orgs.org_type`**, not a UUID comparison anywhere: `COALESCE((SELECT o.org_type = 'system' FROM orgs o WHERE o.id = cocktails.org_id), false) AS "is_classic!"`. Added to `db::cocktails::Cocktail` and mechanically to all 7 existing SQL statements that produce one (`create`'s `RETURNING`, `find_by_id`, `find_by_org_and_name`, `update`'s `RETURNING`, and all three `search` scope arms) — confirmed by reading `api/crates/db/src/cocktails.rs` in full that these are the only 7 call sites. `COALESCE(..., false)` handles personal cocktails (`org_id IS NULL`). Postgres supports correlated subqueries in `RETURNING` referencing the affected row's own columns by the target table's name — `cargo sqlx prepare`'s compile-time check against the live schema will immediately catch it if this syntax needs adjustment.
- **`org_id` is not carried in the URL**, only `useAuthStore().currentOrgId` (already the "current org" concept from milestones 7/8's `OrgSwitcher`/create-form). A bookmarked URL with someone else's `org_id` would just 403 for a different viewer anyway, so there's no shareability upside, and this avoids two sources of truth for "which org" fighting the existing `OrgSwitcher`. Switching orgs via `OrgSwitcher` while on the search screen should live-update `Org Specs` results, which falls out naturally from reading `currentOrgId` directly in the hook rather than trusting a URL copy.
- **URL param names mostly mirror the backend's own query param names** (`scope`, `name`, `glassware`, `method`, `tag`, `ingredient`, `page`), with `must`/`can` as shortened URL aliases for `must_include`/`can_include`. **Changing any filter resets `page` to 1** (done once, in the hook's setter, not left to every call site).
- **No total-count/has-more field exists in `SearchResponse`** (`{ items, page }` only) — pagination controls use the `items.length === 20` (`PAGE_SIZE`) heuristic to enable "Next," documented explicitly as a known backend-contract limitation, not an oversight. Not adding a backend total-count field now — out of scope for what the acceptance criteria need, and the heuristic is a standard, low-risk pagination pattern.
- **Scope switcher reuses `ChipSelect` directly** (no new tabs primitive) — same single-select pill-group component already used for method/glassware/personal-org in milestone 8, with "Org Specs" disabled when `currentOrgId` is null (mirrors the create-form's existing disabled-chip-with-reason pattern).
- **Tag filter is a single free-text input, not multi-select** — this deliberately diverges from product-requirements.md's "tags — multi-select" language, which describes the *creation* form; the search backend's `tag: Option<String>` is a single exact-match value (`tags @> ARRAY[$tag]`), so the filter UI must match the actual contract, not invent AND/OR multi-tag semantics the server doesn't implement.
- **Must/can-include get one new shared component** (`ingredient-multi-picker.tsx`), composing the existing single-select `Combobox`/`useIngredientSearch` (milestone 8) with a removable-chip list, used twice (once per list). The single "ingredient" standard filter reuses `IngredientCombobox` as-is (single-select, already built).
- **`useCocktailSearch`'s `queryKey` starts with `["cocktails", ...]`** so `use-create-cocktail.ts`'s existing `invalidateQueries({ queryKey: ["cocktails"] })` continues to blanket-invalidate this screen's results after a create.
- **The search page wraps its `useSearchParams`-consuming content in `<Suspense>`** from the start. This is a known Next.js App Router requirement (a Client Component calling `useSearchParams` needs a Suspense boundary during static generation) — this project already hit one Next.js-build-time-only gotcha in milestone 7 (the SSR hydration mismatch), so this is treated as a settled requirement, not something to discover at build time again.

## New/changed files

### Backend (`api` crate) — prerequisite
- **`api/crates/db/src/cocktails.rs`** — add `pub is_classic: bool` to `Cocktail`; add the `is_classic` subquery column to the 7 SQL statements listed above.
- **`api/crates/api/src/cocktails/handlers.rs`** — add `pub is_classic: bool` to `CocktailResponse`; set it from `c.is_classic` in `to_response`. No `openapi.rs` change needed (schema already registered, field flows through via `ToSchema`).
- **`api/crates/api/tests/search.rs`** — extend `search_all_includes_personal_org_and_system_org_without_special_casing` (or add alongside it) to assert `is_classic == true` for the seeded "Old Fashioned" item and `== false` for the personal/org items in the same `scope=all` response.
- `cargo test`, `cargo clippy --all-targets -- -D warnings`, `cargo sqlx prepare`.
- `npm run generate:api-types` — confirm `CocktailResponse.is_classic: boolean` appears in `web/src/generated/index.ts`.

### Frontend (`web/`) — no new dependencies needed
- **`web/src/lib/cocktail-search-params.ts`** (new, pure) — `CocktailSearchScope`, `CocktailSearchFilters`, `parseCocktailSearchParams(URLSearchParams)`, `serializeCocktailSearchParams(filters)`. Default scope `"mine"`, default page `1`.
- **`web/src/hooks/use-cocktail-search-params.ts`** (new) — wraps `useSearchParams`/`useRouter`/`usePathname`; exposes `{ filters, setFilters, setPage }`; `setFilters` always resets `page` to 1; uses `router.replace` (not `push`) so filter toggling doesn't spam history.
- **`web/src/hooks/use-cocktail-search.ts`** (new) — `useCocktailSearch(filters)`: `queryKey: ["cocktails", "search", filters, orgId]`; `apiClient.GET("/cocktails", { params: { query: {...} } })` (confirmed shape against `api-client.ts`/generated `search_cocktails` params); `must`/`can` arrays joined to comma-strings for `must_include`/`can_include`; `enabled: isAuthenticated && (scope !== "org" || currentOrgId != null)`.
- **`web/src/components/ui/badge.tsx`** (new) — plain styled `<span data-slot="badge">`, matching existing `data-slot`/`cn()` conventions (no base-ui primitive needed).
- **`web/src/components/cocktails/ingredient-multi-picker.tsx`** (new) — `{ label, selected, onAdd, onRemove }`; composes `IngredientCombobox` + a chip list (remove buttons styled/labeled exactly like `ingredient-line-editor.tsx`'s existing "Remove ingredient" convention); guards against duplicate adds.
- **`web/src/components/cocktails/cocktail-search-results.tsx`** (new) — renders result `Card`s (reusing existing `Card`/`CardHeader`/`CardTitle`), `<Badge>Classic</Badge>` shown only when `is_classic`; Prev/Next buttons using the `items.length === 20` heuristic, with a code comment stating this is a documented backend-contract limitation.
- **`web/src/app/(app)/cocktails/page.tsx`** (new) — client component assembling: `ChipSelect`-based scope switcher, name/tag `Input`s, method/glassware `ChipSelect`s (reusing `cocktail-options.ts`), single-ingredient `IngredientCombobox` filter, two `IngredientMultiPicker`s (must/can), `CocktailSearchResults`. Wrapped in `<Suspense>`.
- **`web/src/app/(app)/layout.tsx`** (edit) — add the first nav link: `<Link href="/cocktails">Browse</Link>` next to the app title.
- **`web/src/app/(app)/page.tsx`** (edit) — drop/update the now-stale "search lands in milestone 9" placeholder copy.

## Test plan

- **`web/src/lib/cocktail-search-params.test.ts`** — parse/serialize round-trip (including `must`/`can` comma-lists), empty-params defaults (`{ scope: "mine", page: 1 }`), empty-list-not-emitted edge case.
- **`web/src/hooks/use-cocktail-search.test.tsx`** — mirrors `use-my-orgs.test.tsx`'s shape: success path asserts the exact `GET` call args (including joined `must_include`/`can_include`), `scope=org` with `currentOrgId: null` never calls `GET`, error path surfaces `isError`.
- **`web/src/components/cocktails/ingredient-multi-picker.test.tsx`** — mirrors `ingredient-line-editor.test.tsx`: Tab reaches the combobox then each "Remove X" button, Enter/Space removes a chip, duplicate-add is a no-op.
- **`web/src/app/(app)/cocktails/page.test.tsx`** — smoke test: mocks `useCocktailSearch`/`next/navigation`, asserts the Classic badge renders only on `is_classic: true` items, asserts Prev/Next disabled states for a full vs. partial page.
- **Playwright `web/e2e/search-classics-badge.spec.ts`** (extracting the existing `registerFreshUser` helper from `create-cocktail-speed.spec.ts` into a shared `e2e/helpers.ts` since this is the second spec needing it): (a) fresh user, `All` scope, search `name=Old Fashioned` → Classic badge visible; (b) same user, `My Specs` scope, same search → no result; (c) same user creates a real org via a direct API call in test setup, `Org Specs` scope, same search → no result.

## Sequencing

1. Backend: `is_classic` field + 7 query edits → `cargo test`/`cargo clippy` → `cargo sqlx prepare`.
2. `npm run generate:api-types` against the running API; confirm `is_classic: boolean` in generated types.
3. Frontend bottom-up: `lib/cocktail-search-params.ts` (+ tests) → `hooks/use-cocktail-search-params.ts` + `use-cocktail-search.ts` (+ hook test) → `ui/badge.tsx` → `ingredient-multi-picker.tsx` (+ test) → `cocktail-search-results.tsx` → `app/(app)/cocktails/page.tsx` (+ smoke test) → nav link + placeholder-copy update.
4. `web/e2e/search-classics-badge.spec.ts` (+ shared `registerFreshUser` extraction).

## Verification

- `cargo test`, `cargo clippy --all-targets -- -D warnings` (backend).
- `npm run typecheck`, `npm run lint`, `npm run test` (frontend) — all clean.
- `docker compose up -d --build` (full stack) → `npm run test:e2e` — both new Playwright scenarios green, matching milestone 9's own Loop prompt.
- No hand-edits under `web/src/generated/`.
- Confirm `next build` succeeds (the `<Suspense>`-around-`useSearchParams` requirement is satisfied, not deferred).
