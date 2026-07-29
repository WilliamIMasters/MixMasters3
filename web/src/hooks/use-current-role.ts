"use client";

import { useAuthStore } from "@/lib/auth-store";
import { useMyOrgs } from "@/hooks/use-my-orgs";

/** The caller's role in the currently-selected org, or `null` if none is
 * selected or the org list hasn't loaded yet. */
export function useCurrentRole(): string | null {
  const currentOrgId = useAuthStore((s) => s.currentOrgId);
  const { data: orgs } = useMyOrgs();

  if (!currentOrgId || !orgs) {
    return null;
  }
  return orgs.find((org) => org.org_id === currentOrgId)?.role ?? null;
}
