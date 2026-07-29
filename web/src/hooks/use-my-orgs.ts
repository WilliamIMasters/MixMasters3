"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";

export function useMyOrgs() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ["orgs", "mine"],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/mine");
      if (error || !data) {
        throw new Error("Failed to load orgs");
      }
      return data;
    },
    enabled: isAuthenticated,
  });
}
