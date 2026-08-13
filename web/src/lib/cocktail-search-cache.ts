import type { CocktailSearchFilters } from "./cocktail-search-params";

/** The Dexie cache only ever holds the filter-free "Browse {scope}" view --
 * full offline search across arbitrary filter combinations would mean
 * reimplementing the server's search filtering client-side. */
export function isDefaultBrowse(filters: CocktailSearchFilters): boolean {
  return (
    filters.page === 1 &&
    !filters.name &&
    !filters.glassware &&
    !filters.method &&
    !filters.tag &&
    !filters.ingredient &&
    filters.must.length === 0 &&
    filters.can.length === 0
  );
}

/** Org-qualified so switching `currentOrgId` (by visiting a different org's
 * detail page, per orgs-ui-design.md §1) never serves a different org's
 * cached list. `null` means nothing is cacheable for this filter set (org
 * scope with no org selected). */
export function scopeCacheKey(filters: Pick<CocktailSearchFilters, "scope">, currentOrgId: string | null): string | null {
  if (filters.scope === "org") {
    return currentOrgId ? `org:${currentOrgId}` : null;
  }
  return filters.scope;
}
