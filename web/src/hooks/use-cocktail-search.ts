"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { isDefaultBrowse, scopeCacheKey } from "@/lib/cocktail-search-cache";
import type { CocktailSearchFilters } from "@/lib/cocktail-search-params";
import { readCachedCocktailSearch, writeCocktailSearchCache, type CachedCocktail } from "@/offline";

export function useCocktailSearch(filters: CocktailSearchFilters) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));
  const currentOrgId = useAuthStore((s) => s.currentOrgId);

  const cacheKey = scopeCacheKey(filters, currentOrgId);
  const isCacheableFilters = isDefaultBrowse(filters);

  // Tagged with the cacheKey it was read for, so a scope switch can never
  // transiently show a *different* scope's stale cache while the new
  // scope's read is still in flight -- computing `cached` below strictly
  // requires an exact cacheKey match, not just "the last thing we read".
  const [cachedFor, setCachedFor] = useState<{ cacheKey: string; rows: CachedCocktail[] } | null>(null);

  useEffect(() => {
    if (!isCacheableFilters || cacheKey === null) {
      return;
    }
    let cancelled = false;
    readCachedCocktailSearch(cacheKey).then((rows) => {
      // `null` means no cache row exists yet for this key -- nothing to
      // record, `cached` below simply stays null.
      if (!cancelled && rows !== null) setCachedFor({ cacheKey, rows });
    });
    return () => {
      cancelled = true;
    };
  }, [isCacheableFilters, cacheKey]);

  // Also re-checks `isCacheableFilters`, not just the cacheKey: if the user
  // adds a filter (name/tag/method/...) while staying on the same scope,
  // `cacheKey` doesn't change but this search is no longer cacheable, and a
  // stale default-browse cache must not leak in as if it were a filtered
  // result.
  const cached = isCacheableFilters && cachedFor?.cacheKey === cacheKey ? cachedFor.rows : null;

  const query = useQuery({
    queryKey: ["cocktails", "search", filters, currentOrgId],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/cocktails", {
        params: {
          query: {
            scope: filters.scope,
            org_id: filters.scope === "org" ? currentOrgId : undefined,
            name: filters.name,
            glassware: filters.glassware,
            method: filters.method,
            tag: filters.tag,
            ingredient: filters.ingredient,
            must_include: filters.must.length > 0 ? filters.must.join(",") : undefined,
            can_include: filters.can.length > 0 ? filters.can.join(",") : undefined,
            page: filters.page,
          },
        },
      });
      if (error || !data) {
        throw new Error("Failed to search cocktails");
      }
      return data;
    },
    enabled: isAuthenticated && (filters.scope !== "org" || currentOrgId != null),
    // Fail fast rather than retry with backoff -- while offline that delay
    // only stands between the user and the Dexie fallback below.
    retry: false,
  });

  // A side effect on Dexie, deliberately kept out of the render-computed
  // value below (react-hooks/set-state-in-effect), same as
  // use-ingredient-catalog.ts's own write-through effect.
  useEffect(() => {
    if (!query.isSuccess || !isCacheableFilters || cacheKey === null) return;
    void writeCocktailSearchCache(cacheKey, query.data.items);
  }, [query.isSuccess, query.data, isCacheableFilters, cacheKey]);

  // query.isError, not !query.isSuccess -- the old condition was true for
  // *any* non-success state, including ordinary in-flight loading on every
  // filter/scope change (a fresh queryKey always starts pending). That
  // falsely flipped this to true while fully online, disabling every filter
  // control and showing "you're offline" for the length of a normal
  // request -- worse the slower/further away the API is. Only a genuinely
  // failed request (offline, timeout, server error) should fall back to
  // the cache.
  const isServingFromCache = query.isError && cached !== null;
  // Same reasoning as isServingFromCache above -- items must not silently
  // fall back to a stale cache during ordinary pending/loading just because
  // one happens to exist; only once we've actually decided we're serving
  // from it.
  const items = query.data?.items ?? (isServingFromCache ? cached : null) ?? [];

  return {
    ...query,
    items,
    isServingFromCache,
    isReady: query.isSuccess || isServingFromCache,
  };
}
