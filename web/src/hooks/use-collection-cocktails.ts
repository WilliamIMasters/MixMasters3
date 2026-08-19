"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

/**
 * Cocktails belonging to a single menu, for the menu detail screen.
 * Deliberately its own hook rather than reusing `useCocktailSearch` (that
 * hook is tightly coupled to the search screen's filter-object/URL-param
 * model and Dexie read-through cache, which this simpler view doesn't
 * need) -- just `GET /cocktails?scope=org&org_id=...&collection_id=...`,
 * the `collection_id` filter added alongside this screen.
 *
 * `collectionId: null` means the virtual "Unsorted" menu -- sends
 * `unassigned_only=true` instead of a `collection_id`, for the
 * `/orgs/[orgId]/menus/unassigned` sentinel route.
 */
export function useCollectionCocktails(orgId: string, collectionId: string | null, page?: number) {
  return useQuery({
    queryKey: ["orgs", "detail", orgId, "collections", collectionId, "cocktails", page],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/cocktails", {
        params: {
          query:
            collectionId === null
              ? { scope: "org", org_id: orgId, unassigned_only: true, page }
              : { scope: "org", org_id: orgId, collection_id: collectionId, page },
        },
      });
      if (error || !data) {
        throw new Error("Failed to load this menu's cocktails");
      }
      return data;
    },
    enabled: Boolean(orgId) && collectionId !== "",
  });
}
