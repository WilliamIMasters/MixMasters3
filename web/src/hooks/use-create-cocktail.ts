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
 * Uses React Query's `useMutation` rather than `use-auth.ts`'s hand-rolled
 * `useCallback` style -- unlike login/register, creating a cocktail needs to
 * invalidate the "My Specs" list (milestone 9), which is exactly what
 * `useMutation` + `invalidateQueries` is for.
 */
export function useCreateCocktail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: components["schemas"]["CreateCocktailRequest"]) => {
      const { data, error } = await apiClient.POST("/cocktails", { body });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to create cocktail");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["cocktails"] });
    },
  });
}
