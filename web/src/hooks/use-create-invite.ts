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
 * Sends a targeted invite (`POST /orgs/{org_id}/invites`, manager-only per
 * orgs-ui-design.md §3.2 Members Tab -- `MemberInviteBar` wraps its form in
 * `RoleGate minRole="manager"` rather than this hook re-checking role, to
 * keep the permission check in one place). No role selector -- every
 * invitee joins as `bartender`, role changes happen afterward from the
 * member list. On success, invalidates this org's pending-invites query
 * (`useOrgPendingInvites`) so the new "Pending" row appears without a
 * manual refetch.
 */
export function useCreateInvite(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (email: string) => {
      const { data, error } = await apiClient.POST("/orgs/{org_id}/invites", {
        params: { path: { org_id: orgId } },
        body: { email },
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to send invite");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "invites"] });
    },
  });
}
