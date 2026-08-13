"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { readCachedOrgSummaries, writeOrgSummariesCache, type OrgSummary } from "@/offline";

/**
 * Powers the Orgs List screen's org card grid (orgs-ui-design.md §2.2) --
 * one batched call for name/role/member_count/menu_count per org, rather
 * than N+1 per-card fetches. Additive alongside `useMyOrgs`, which
 * `useCurrentRole`/`CocktailForm` still depend on.
 *
 * Read-through Dexie cache (orgs-ui-design.md §6 Offline Behaviour), same
 * shape as `useCocktailSearch`: fall back to the cache only once the
 * network request has actually failed (`query.isError`, not
 * `!query.isSuccess` -- see that hook's own comment for why the latter
 * falsely fires during ordinary loading), write through on success as a
 * side effect kept out of the render-computed value.
 */
export function useOrgsSummary() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  const [cached, setCached] = useState<OrgSummary[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    readCachedOrgSummaries().then((rows) => {
      // `null` means no cache row exists yet -- nothing to record, `cached`
      // simply stays null.
      if (!cancelled && rows !== null) setCached(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const query = useQuery({
    queryKey: ["orgs", "summary"],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/summary");
      if (error || !data) {
        throw new Error("Failed to load org summary");
      }
      return data;
    },
    enabled: isAuthenticated,
    // Fail fast rather than retry with backoff -- while offline that delay
    // only stands between the user and the Dexie fallback below.
    retry: false,
  });

  useEffect(() => {
    if (!query.isSuccess) return;
    void writeOrgSummariesCache(query.data);
  }, [query.isSuccess, query.data]);

  // query.isError, not !query.isSuccess -- see use-cocktail-search.ts's
  // comment on the same line: the latter is also true during ordinary
  // pending/loading, which would falsely flip this on for the length of a
  // normal request.
  const isServingFromCache = query.isError && cached !== null;
  const orgs = query.data ?? (isServingFromCache ? cached : null) ?? [];

  return {
    ...query,
    orgs,
    isServingFromCache,
    isReady: query.isSuccess || isServingFromCache,
  };
}
