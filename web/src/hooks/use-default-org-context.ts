"use client";

import { useEffect } from "react";

import { useMyOrgs } from "@/hooks/use-my-orgs";
import { useAuthStore } from "@/lib/auth-store";

/**
 * Mirrors the old `OrgSwitcher`'s auto-select-first-org side effect, without
 * reviving its visible dropdown (removed per orgs-ui-design.md §1). Org
 * context is now primarily set by visiting an org's detail page
 * (`/orgs/[orgId]`, unconditionally, see that page's own effect) -- but the
 * /cocktails browse page's "Org" scope filter still needs *some* sensible
 * default before the user has ever visited an org detail page (the cocktail
 * create/edit form's own org+menu picker is local state, unrelated to
 * `currentOrgId`). Only fires when nothing is already selected, so a real
 * org-detail visit always takes precedence over this fallback.
 */
export function useDefaultOrgContext() {
  const { data: orgs } = useMyOrgs();
  const currentOrgId = useAuthStore((s) => s.currentOrgId);
  const setCurrentOrgId = useAuthStore((s) => s.setCurrentOrgId);

  useEffect(() => {
    if (!currentOrgId && orgs && orgs.length > 0) {
      setCurrentOrgId(orgs[0].org_id);
    }
  }, [currentOrgId, orgs, setCurrentOrgId]);
}
