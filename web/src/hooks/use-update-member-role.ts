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

interface UpdateMemberRoleInput {
  userId: string;
  role: string;
}

/**
 * Changes a member's role (`PATCH /orgs/{org_id}/members/{user_id}`,
 * manager-only). The backend already rejects (403) any attempt to change
 * the org's owner's role, for any manager -- this hook doesn't duplicate
 * that guard; `MemberListRow` (orgs-ui-design.md §3.2 Ownership Model)
 * disables the control on the owner's own row instead. Plain invalidate on
 * success, no optimistic update -- role changes here aren't latency
 * sensitive enough to warrant the rollback complexity.
 */
export function useUpdateMemberRole(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, role }: UpdateMemberRoleInput) => {
      const { data, error } = await apiClient.PATCH("/orgs/{org_id}/members/{user_id}", {
        params: { path: { org_id: orgId, user_id: userId } },
        body: { role },
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to update role");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "members"] });
    },
  });
}
