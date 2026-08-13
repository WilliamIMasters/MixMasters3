"use client";

import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/lib/api-client";

/**
 * Pending invites for an org, powering the Members tab's "Pending" rows
 * (orgs-ui-design.md §3.2). `GET /orgs/{org_id}/invites` -- any member may
 * view, matching `list_members`'s access level (this is read-only info,
 * not a manager-only action).
 */
export function useOrgPendingInvites(orgId: string, page?: number) {
  return useQuery({
    queryKey: ["orgs", "detail", orgId, "invites", page],
    queryFn: async () => {
      const { data, error } = await apiClient.GET("/orgs/{org_id}/invites", {
        params: { path: { org_id: orgId }, query: { page } },
      });
      if (error || !data) {
        throw new Error("Failed to load pending invites");
      }
      return data;
    },
    enabled: Boolean(orgId),
  });
}
