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
 * Removes a member (`DELETE /orgs/{org_id}/members/{user_id}`,
 * manager-only). The backend already rejects (403) removing the org's
 * owner, for any manager -- `MemberListRow` disables the Remove control on
 * the owner's own row rather than this hook duplicating that guard.
 * Invalidates both the member list (the row disappears) and the org
 * summary (member_count) on success.
 */
export function useRemoveMember(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (userId: string) => {
      const { error } = await apiClient.DELETE("/orgs/{org_id}/members/{user_id}", {
        params: { path: { org_id: orgId, user_id: userId } },
      });
      if (error) {
        throw new Error(errorMessage(error) ?? "Failed to remove member");
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "members"] });
      void queryClient.invalidateQueries({ queryKey: ["orgs", "summary"] });
    },
  });
}
