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

type PendingInvite = components["schemas"]["PendingInviteResponse"];

/**
 * Declining an invite (orgs-ui-design.md §2.3): "Card is removed from the
 * list optimistically on accept/decline, with rollback on error." Unlike
 * accept, decline doesn't create a membership, so there's nothing to
 * invalidate beyond the invites list itself -- `onSettled` refetches it to
 * reconcile with the server's actual state.
 */
export function useDeclineInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteId: string) => {
      const { data, error } = await apiClient.POST("/orgs/invites/{invite_id}/decline", {
        params: { path: { invite_id: inviteId } },
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to decline invite");
      }
      return data;
    },
    onMutate: async (inviteId: string) => {
      await queryClient.cancelQueries({ queryKey: ["orgs", "invites", "mine"] });
      const previousInvites = queryClient.getQueryData<PendingInvite[]>(["orgs", "invites", "mine"]);
      queryClient.setQueryData<PendingInvite[]>(["orgs", "invites", "mine"], (old) =>
        old?.filter((invite) => invite.id !== inviteId)
      );
      return { previousInvites };
    },
    onError: (_err, _inviteId, context) => {
      if (context?.previousInvites) {
        queryClient.setQueryData(["orgs", "invites", "mine"], context.previousInvites);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "invites", "mine"] });
    },
  });
}
