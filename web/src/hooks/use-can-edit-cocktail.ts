"use client";

import { useMyOrgs } from "@/hooks/use-my-orgs";
import { useAuthStore } from "@/lib/auth-store";
import { roleAtLeast } from "@/lib/roles";

interface EditableCocktail {
  owner_id?: string | null;
  org_id?: string | null;
}

/**
 * Mirrors the backend's own `authz::authorize_cocktail_write` exactly:
 * owner-only for a personal cocktail, supervisor+ (via the caller's role in
 * THAT cocktail's own org, not whichever org is currently selected in the
 * OrgSwitcher) for an org cocktail. A system-org (Mix Masters Classics)
 * cocktail is never editable -- not via an org_id comparison, but because
 * the system org is never joinable, so `orgs` can never contain a
 * membership row for it and the role lookup below naturally comes up empty.
 * This is a UI convenience gate only; the API enforces the real boundary.
 *
 * Assumes exactly one of owner_id/org_id is ever set, per the DB's own
 * `cocktails_owner_xor_org` CHECK constraint -- if that were ever violated,
 * this would incorrectly fall through the owner_id branch without checking
 * org role. Not reachable today; noted so a future schema change doesn't
 * silently break this assumption.
 */
export function useCanEditCocktail(cocktail: EditableCocktail | undefined): boolean {
  const userId = useAuthStore((s) => s.user?.id);
  const { data: orgs } = useMyOrgs();

  if (!cocktail) {
    return false;
  }
  if (cocktail.owner_id) {
    return cocktail.owner_id === userId;
  }
  if (cocktail.org_id) {
    const role = orgs?.find((org) => org.org_id === cocktail.org_id)?.role;
    return roleAtLeast(role, "supervisor");
  }
  return false;
}
