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
 * Transfers org ownership (`POST /orgs/{org_id}/transfer-ownership`,
 * owner-only per orgs-ui-design.md §3.2). The backend promotes the
 * recipient to manager in the same transaction if they aren't already one.
 * Invalidates the org detail query (owner_id moves) and the member list
 * (the recipient's role may have changed) on success -- plain invalidate,
 * no optimistic update, since this is rare/high-stakes enough that a brief
 * refetch delay is fine.
 */
export function useTransferOwnership(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newOwnerUserId: string) => {
      const { data, error } = await apiClient.POST("/orgs/{org_id}/transfer-ownership", {
        params: { path: { org_id: orgId } },
        body: { new_owner_user_id: newOwnerUserId },
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to transfer ownership");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId] });
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "members"] });
    },
  });
}
