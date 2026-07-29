---
name: nextjs-frontend
description: Use when writing or modifying anything under web/ — Next.js App Router routes/components, data hooks, the generated API client, Dexie offline caching, or PWA/service-worker config. Trigger on any TSX/TS change in the web app, new screens, search UI, or offline behavior.
---

# Next.js Frontend Patterns (App Router + TS + Dexie + PWA)

## Layering
Components render → hooks fetch (React Query wrapping the generated client) → generated client calls the API. Components never import from `generated/` directly — always through a hook.

## Generated client
- `web/src/generated/` is produced by `npm run generate:api-types` from the API's live OpenAPI spec. Never hand-edit it.
- If a backend change breaks a call site, that's the contract-sync loop working correctly — fix the call site, don't patch the generated file.
- Regenerate *before* making frontend changes that depend on a backend change already merged, not after.

## Data hooks
```ts
// One hook per data need, not one giant "useApi" grab-bag
export function useCocktailSearch(scope: SearchScope, filters: SearchFilters) {
  return useQuery({
    queryKey: ['cocktails', scope, filters],
    queryFn: () => searchCocktails(scope, filters),
  });
}
```
Business logic (building must/can-include query params, formatting hierarchy breadcrumbs, role-based UI gating) lives in `lib/` or the hook itself — never inline in JSX.

## Offline (Dexie) — view-only in v1
```ts
// web/src/offline/db.ts
export class AppDB extends Dexie {
  ingredients!: Table<Ingredient, string>;
  recentCocktails!: Table<Cocktail, string>;

  constructor() {
    super('cocktail-spec-app');
    this.version(1).stores({
      ingredients: 'id, parentId, name',
      recentCocktails: 'id, updatedAt',
    });
  }
}
```
- Reads: try network, fall back to Dexie on failure/offline (`navigator.onLine` + fetch failure both count).
- Writes: always require connectivity. Disable the relevant controls and show an explicit offline banner — do not silently queue; a write queue is explicitly out of scope for v1.
- Don't put anything in Dexie that isn't listed in `docs/architecture.md`'s offline section — scope creep here undermines the "view-only" contract.

## PWA
- Service worker (Workbox) handles static asset caching for installability and fast repeat loads.
- Data freshness is handled by React Query + Dexie, not by the service worker's cache — keep those concerns separate so cache invalidation stays predictable.

## Search UI
- Filters (name, glassware, method, tags, must/can-include ingredients) are reflected in URL search params so results are shareable/bookmarkable and back/forward works correctly.
- The `All` scope is just another scope value passed to the same search hook — there is no special-case "classics fallback" branch anywhere in the frontend; if you find yourself writing one, stop, the backend already handles this via `org_type` in the `All` query.

## Testing
- Unit test hooks/lib with mocked query responses (Vitest).
- Component tests for screens (Testing Library) — assert on rendered role-gated UI (e.g. a bartender never sees an edit button), not implementation details.
- Playwright e2e for the acceptance-criteria-bearing flows defined in `docs/loop-engineering.md` — run against the real API/DB via `docker compose`, never against mocks.
