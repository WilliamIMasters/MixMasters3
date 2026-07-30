"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import type { CocktailSearchFilters } from "@/lib/cocktail-search-params";

export function useCocktailSearch(filters: CocktailSearchFilters) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));
  const currentOrgId = useAuthStore((s) => s.currentOrgId);

  return useQuery({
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
  });
}
