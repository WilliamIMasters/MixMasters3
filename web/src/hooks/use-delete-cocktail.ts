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

export function useDeleteCocktail() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await apiClient.DELETE("/cocktails/{id}", { params: { path: { id } } });
      if (error) {
        throw new Error(errorMessage(error) ?? "Failed to delete cocktail");
      }
    },
    onSuccess: (_data, id) => {
      void queryClient.invalidateQueries({ queryKey: ["cocktails"] });
      queryClient.removeQueries({ queryKey: ["cocktails", "detail", id] });
    },
  });
}
