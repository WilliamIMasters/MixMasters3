"use client";

import { useState } from "react";

import { CreateMenuButton } from "@/components/orgs/create-menu-button";
import { MenuListItem } from "@/components/orgs/menu-list-item";
import { UnassignedMenuCard } from "@/components/orgs/unassigned-menu-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrgCollections } from "@/hooks/use-org-collections";

// Mirrors the backend's own page size (see `MemberList`/`CocktailSearchResults`)
// -- there's no total-count/has-more field on the collections response, so
// `menus.length === PAGE_SIZE` is the heuristic for whether a "Next" page
// might exist.
const PAGE_SIZE = 20;

/**
 * Menus tab's menu list (orgs-ui-design.md §3.2 Menus Tab) -- loading
 * skeleton, error state, empty state ("No menus yet" + inline
 * `CreateMenuButton` prompt), paginated list of `MenuListItem`s. Pagination
 * follows `MemberList`'s local-state Prev/Next pattern (no URL sync).
 *
 * The empty state's "Create Menu" prompt reuses `CreateMenuButton` directly
 * rather than a bespoke empty-state CTA, so its role-gating (supervisor+)
 * isn't reimplemented here -- a bartender viewing an empty Menus tab sees
 * just the "No menus yet." text with no action, per the app's
 * absent-not-disabled convention.
 */
export function MenuList({ orgId, unassignedCount }: { orgId: string; unassignedCount: number }) {
  const [page, setPage] = useState(1);
  const { menus, isLoading, isServingFromCache, isReady } = useOrgCollections(orgId, page);
  const showUnassigned = page === 1 && unassignedCount > 0;

  // isReady mirrors useOrgDetail/useOrgsSummary's convention (isSuccess ||
  // isServingFromCache) -- once a genuinely-failed page-1 fetch is being
  // served from the Dexie cache, this renders the cached rows immediately
  // instead of the skeleton or error text below.
  if (isLoading && !isReady) {
    return (
      <div role="status" aria-label="Loading menus" className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (!isReady) {
    return <p className="text-sm text-destructive-text">Couldn&apos;t load menus.</p>;
  }

  if (menus.length === 0 && page === 1 && !showUnassigned) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <p className="text-sm text-muted-foreground">No menus yet.</p>
        <CreateMenuButton orgId={orgId} triggerLabel="Create your first menu" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {isServingFromCache && (
        <p className="text-sm text-muted-foreground">You&apos;re offline — showing cached menus.</p>
      )}
      {showUnassigned && <UnassignedMenuCard orgId={orgId} count={unassignedCount} />}
      {menus.length === 0 ? (
        <p className="text-sm text-muted-foreground">No named menus yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {menus.map((menu) => (
            <MenuListItem key={menu.id} orgId={orgId} menu={menu} />
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 pt-2">
        <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
          Prev
        </Button>
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          // isServingFromCache forces Next off regardless of row count --
          // only page 1 is ever cached (orgs-ui-design.md §6), mirroring
          // CocktailSearchResults' `nextDisabled`.
          disabled={menus.length < PAGE_SIZE || isServingFromCache}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
