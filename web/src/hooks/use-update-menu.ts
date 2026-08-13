"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import type { components } from "@/generated";

function errorMessage(error: unknown): string | undefined {
  if (
    error &&
    typeof error === "object" &&
    "error" in error &&
    typeof (error as { error: unknown }).error === "string"
  ) {
    return (error as { error: string }).error;
  }
  return undefined;
}

/**
 * Renames a menu (`PATCH /collections/{id}`, already existed -- just unused
 * by any screen before this one). Invalidates both this menu's own detail
 * cache and the org's collections list, so a rename shows up immediately in
 * both the menu detail header and back on the Menus tab.
 */
export function useUpdateMenu(orgId: string, collectionId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: components["schemas"]["CreateCollectionRequest"]) => {
      const { data, error } = await apiClient.PATCH("/collections/{id}", {
        params: { path: { id: collectionId } },
        body,
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to update menu");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["collections", "detail", collectionId] });
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "collections"] });
    },
  });
}
