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

/**
 * Creates an org (`POST /orgs`). Fills a scope gap in
 * docs/orgs-ui-design.md: §2.1's header "Create Org" action and §2.5's
 * empty-state CTA both reference this flow, but the doc's own §5 Component
 * Inventory never assigns it a component/hook -- there was zero frontend UI
 * for org creation before this. The creator becomes the org's first
 * manager/owner server-side (Milestone A/B, already shipped); this hook
 * invalidates `["orgs","summary"]` so the new org card appears via refetch,
 * matching `useAcceptInvite`'s "no synthetic optimistic insert" trade-off --
 * fabricating member/menu counts client-side isn't worth it for a brief
 * round-trip.
 *
 * Also invalidates `["orgs","mine"]` (the global `QueryClient`'s 30s
 * `staleTime` means without this, `useCurrentRole`/`RoleGate` -- which
 * `useMyOrgs` backs -- keep serving the pre-creation, org-less cached list
 * for up to 30s, so a user who creates an org and immediately opens its own
 * detail page sees every manager-gated control (Invite bar, editable role
 * select) incorrectly hidden, as if they weren't a member yet). Same
 * "keep useMyOrgs in sync with real membership" reasoning as
 * `useAcceptInvite`'s `onSuccess`.
 */
export function useCreateOrg() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: components["schemas"]["CreateOrgRequest"]) => {
      const { data, error } = await apiClient.POST("/orgs", { body });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to create org");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "summary"] });
      void queryClient.invalidateQueries({ queryKey: ["orgs", "mine"] });
    },
  });
}
