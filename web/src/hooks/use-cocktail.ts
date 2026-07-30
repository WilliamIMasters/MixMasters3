"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";

export function useCocktail(id: string) {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ["cocktails", "detail", id],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/cocktails/{id}", { params: { path: { id } } });
      if (error || !data) {
        throw new Error("Couldn't load this cocktail — check the link or your access.");
      }
      return data;
    },
    enabled: isAuthenticated && Boolean(id),
    // Fail fast, matching use-cocktail-search.ts -- a 403/404 is
    // deterministic, retrying it just delays the error state.
    retry: false,
  });
}
