"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";
import { readCachedOrgDetail, writeOrgDetailCache, type OrgDetail } from "@/offline";

/**
 * Full org detail (description, invite_code, owner_id, member/menu counts)
 * for the Org Detail header (orgs-ui-design.md §3.1). The header can render
 * instantly from the `orgs/summary` list cache for name/counts while this
 * streams in the fuller record.
 *
 * Read-through Dexie cache (orgs-ui-design.md §6), mirroring
 * `useCocktailSearch`: the cached detail is tagged with the `orgId` it was
 * read for, so navigating from one org's detail page to another can never
 * transiently show the *previous* org's stale cached header while the new
 * org's read is still in flight -- `cached` below requires an exact orgId
 * match against the current one.
 */
export function useOrgDetail(orgId: string) {
  const [cachedFor, setCachedFor] = useState<{ orgId: string; detail: OrgDetail } | null>(null);

  useEffect(() => {
    if (!orgId) return;
    let cancelled = false;
    readCachedOrgDetail(orgId).then((detail) => {
      if (!cancelled && detail !== null) setCachedFor({ orgId, detail });
    });
    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const cached = cachedFor?.orgId === orgId ? cachedFor.detail : null;

  const query = useQuery({
    queryKey: ["orgs", "detail", orgId],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/{org_id}", {
        params: { path: { org_id: orgId } },
      });
      if (error || !data) {
        throw new Error("Failed to load org");
      }
      return data;
    },
    enabled: Boolean(orgId),
    // Fail fast rather than retry with backoff -- while offline that delay
    // only stands between the user and the Dexie fallback below.
    retry: false,
  });

  useEffect(() => {
    if (!query.isSuccess) return;
    void writeOrgDetailCache(query.data);
  }, [query.isSuccess, query.data]);

  // query.isError, not !query.isSuccess -- see use-cocktail-search.ts's
  // comment: the latter is also true during ordinary pending/loading.
  const isServingFromCache = query.isError && cached !== null;
  const org = query.data ?? (isServingFromCache ? cached : null) ?? null;

  return {
    ...query,
    org,
    isServingFromCache,
    isReady: query.isSuccess || isServingFromCache,
  };
}
