"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";
import { readCachedOrgCollections, writeOrgCollectionsCache, type MenuListItem } from "@/offline";

/**
 * Paginated collection ("menu") list for the Menus tab
 * (orgs-ui-design.md §3.2, "menu" is the user-facing term for `collections`).
 *
 * Read-through Dexie cache, page-1-only -- same rules as `useOrgMembers`:
 * only page 1 is cached, page > 1 falls back to a plain failed/empty query
 * offline rather than serving stale or wrong data, and the cache is tagged
 * with the `orgId` it was read for so switching orgs can't show a stale
 * cross-org page-1 list.
 */
export function useOrgCollections(orgId: string, page?: number) {
  const isPageOne = (page ?? 1) === 1;

  const [cachedFor, setCachedFor] = useState<{ orgId: string; menus: MenuListItem[] } | null>(null);

  useEffect(() => {
    if (!orgId || !isPageOne) return;
    let cancelled = false;
    readCachedOrgCollections(orgId).then((menus) => {
      if (!cancelled && menus !== null) setCachedFor({ orgId, menus });
    });
    return () => {
      cancelled = true;
    };
  }, [orgId, isPageOne]);

  const cached = isPageOne && cachedFor?.orgId === orgId ? cachedFor.menus : null;

  const query = useQuery({
    queryKey: ["orgs", "detail", orgId, "collections", page],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/{org_id}/collections", {
        params: { path: { org_id: orgId }, query: { page } },
      });
      if (error || !data) {
        throw new Error("Failed to load menus");
      }
      return data;
    },
    enabled: Boolean(orgId),
    // Fail fast rather than retry with backoff -- while offline that delay
    // only stands between the user and the Dexie fallback below.
    retry: false,
  });

  useEffect(() => {
    if (!query.isSuccess || !isPageOne) return;
    void writeOrgCollectionsCache(orgId, query.data);
  }, [query.isSuccess, query.data, isPageOne, orgId]);

  // query.isError, not !query.isSuccess -- see use-cocktail-search.ts's
  // comment: the latter is also true during ordinary pending/loading.
  const isServingFromCache = query.isError && cached !== null;
  const menus = query.data ?? (isServingFromCache ? cached : null) ?? [];

  return {
    ...query,
    menus,
    isServingFromCache,
    isReady: query.isSuccess || isServingFromCache,
  };
}
