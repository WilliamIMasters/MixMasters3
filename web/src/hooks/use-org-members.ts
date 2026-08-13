"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";
import { readCachedOrgMembers, writeOrgMembersCache, type OrgMember } from "@/offline";

/**
 * Paginated member list for the Members tab (orgs-ui-design.md §3.2).
 *
 * Read-through Dexie cache, page-1-only (orgs-ui-design.md §6): only page 1
 * is ever written to/read from Dexie, mirroring `CocktailSearchResults`'
 * `nextDisabled` constraint -- there's nothing to page into while offline,
 * so page > 1 is left to fail/empty like a normal failed query instead of
 * silently serving wrong or stale data for a page that was never cached.
 * Tagged with the `orgId` it was read for, same reasoning as
 * `useOrgDetail`, so switching orgs can't transiently show a different
 * org's cached page-1 members.
 */
export function useOrgMembers(orgId: string, page?: number) {
  const isPageOne = (page ?? 1) === 1;

  const [cachedFor, setCachedFor] = useState<{ orgId: string; members: OrgMember[] } | null>(null);

  useEffect(() => {
    if (!orgId || !isPageOne) return;
    let cancelled = false;
    readCachedOrgMembers(orgId).then((members) => {
      if (!cancelled && members !== null) setCachedFor({ orgId, members });
    });
    return () => {
      cancelled = true;
    };
  }, [orgId, isPageOne]);

  const cached = isPageOne && cachedFor?.orgId === orgId ? cachedFor.members : null;

  const query = useQuery({
    queryKey: ["orgs", "detail", orgId, "members", page],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/{org_id}/members", {
        params: { path: { org_id: orgId }, query: { page } },
      });
      if (error || !data) {
        throw new Error("Failed to load members");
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
    void writeOrgMembersCache(orgId, query.data);
  }, [query.isSuccess, query.data, isPageOne, orgId]);

  // query.isError, not !query.isSuccess -- see use-cocktail-search.ts's
  // comment: the latter is also true during ordinary pending/loading.
  const isServingFromCache = query.isError && cached !== null;
  const members = query.data ?? (isServingFromCache ? cached : null) ?? [];

  return {
    ...query,
    members,
    isServingFromCache,
    isReady: query.isSuccess || isServingFromCache,
  };
}
