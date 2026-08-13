"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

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
 * Deletes a menu (`PATCH`'s sibling `DELETE /collections/{id}`, already
 * existed). Non-destructive to its cocktails -- the `collection_id` foreign
 * key is `ON DELETE SET NULL`, so they're simply un-assigned from the menu,
 * not deleted (see the confirm dialog copy in the menu detail page).
 */
export function useDeleteMenu(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (collectionId: string) => {
      const { error } = await apiClient.DELETE("/collections/{id}", {
        params: { path: { id: collectionId } },
      });
      if (error) {
        throw new Error(errorMessage(error) ?? "Failed to delete menu");
      }
    },
    onSuccess: (_data, collectionId) => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "collections"] });
      queryClient.removeQueries({ queryKey: ["collections", "detail", collectionId] });
    },
  });
}
