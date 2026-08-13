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
 * Accepting an invite (orgs-ui-design.md §2.4): the invite card disappears
 * immediately -- optimistic removal from the `["orgs","invites","mine"]`
 * cache in `onMutate`, rolled back in `onError`. On success both
 * `["orgs","summary"]` (the org card grid) and `["orgs","mine"]` (which
 * `useCurrentRole`/`CocktailForm` depend on for role-gating) are
 * invalidated so the newly-joined org and its role show up everywhere,
 * reconciling the "a new org card appears" side of the optimistic flow.
 * Errors are deliberately NOT swallowed here -- the design doc calls for an
 * inline error in the response dialog (the user is mid-flow), so the
 * mutation's own error state is left for the calling component to render.
 */
export function useAcceptInvite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (inviteId: string) => {
      const { data, error } = await apiClient.POST("/orgs/invites/{invite_id}/accept", {
        params: { path: { invite_id: inviteId } },
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to accept invite");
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
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "summary"] });
      void queryClient.invalidateQueries({ queryKey: ["orgs", "mine"] });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "invites", "mine"] });
    },
  });
}
