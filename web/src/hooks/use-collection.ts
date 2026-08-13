"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

/**
 * A single menu's own detail (name/description) for the menu detail screen
 * (`GET /collections/{id}`, already existed pre-Milestone-A -- only the
 * screen consuming it was missing). Deliberately no offline/Dexie caching --
 * out of scope for this fix, same as the rest of this screen (Milestone G
 * only ever cached org/member/collection *lists*, not a single collection's
 * detail).
 */
export function useCollection(collectionId: string) {
  return useQuery({
    queryKey: ["collections", "detail", collectionId],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/collections/{id}", {
        params: { path: { id: collectionId } },
      });
      if (error || !data) {
        throw new Error("Failed to load menu");
      }
      return data;
    },
    enabled: Boolean(collectionId),
  });
}
