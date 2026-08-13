"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";

/**
 * Pending org invites addressed to the caller, across every org
 * (orgs-ui-design.md §2.3) -- powers the invite notification cards above
 * the org grid on `/orgs`.
 */
export function useMyInvites() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  return useQuery({
    queryKey: ["orgs", "invites", "mine"],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/invites/mine");
      if (error || !data) {
        throw new Error("Failed to load invites");
      }
      return data;
    },
    enabled: isAuthenticated,
  });
}
