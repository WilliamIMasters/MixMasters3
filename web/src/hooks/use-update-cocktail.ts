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

export function useUpdateCocktail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: string;
      body: components["schemas"]["UpdateCocktailRequest"];
    }) => {
      const { data, error } = await apiClient.PATCH("/cocktails/{id}", { params: { path: { id } }, body });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to save cocktail");
      }
      return data;
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["cocktails"] });
      queryClient.setQueryData(["cocktails", "detail", data.id], data);
    },
  });
}
