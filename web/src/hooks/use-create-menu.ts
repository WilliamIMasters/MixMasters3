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
 * Creates a menu (`POST /orgs/{org_id}/collections` -- "menu" is the
 * user-facing term for `collections`, orgs-ui-design.md §3.2 Menus Tab).
 * Role gating (supervisor+) lives in `CreateMenuButton`'s `RoleGate`
 * wrapper, not here -- mirrors `useCreateInvite`'s split between hook and
 * gated component.
 *
 * Invalidates `["orgs", "detail", orgId, "collections"]` as a *partial*
 * key -- `useOrgCollections`'s actual query key appends a `page` element
 * (`["orgs","detail",orgId,"collections",page]`), so an exact-key
 * invalidate would only bust whichever page happened to be cached under
 * `page: undefined`. React Query treats a shorter key as a prefix match,
 * so this busts every cached page for this org at once, ensuring a newly
 * created menu is visible regardless of which page the viewer is on.
 */
export function useCreateMenu(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: components["schemas"]["CreateCollectionRequest"]) => {
      const { data, error } = await apiClient.POST("/orgs/{org_id}/collections", {
        params: { path: { org_id: orgId } },
        body,
      });
      if (error || !data) {
        throw new Error(errorMessage(error) ?? "Failed to create menu");
      }
      return data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["orgs", "detail", orgId, "collections"] });
    },
  });
}
