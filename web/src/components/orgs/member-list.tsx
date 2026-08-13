"use client";

import { useState } from "react";

import { MemberListRow } from "@/components/orgs/member-list-row";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrgMembers } from "@/hooks/use-org-members";
import { useOrgPendingInvites } from "@/hooks/use-org-pending-invites";
import { useAuthStore } from "@/lib/auth-store";

// Mirrors the backend's own page size (see CocktailSearchResults) -- there's
// no total-count/has-more field on the members response, so
// `members.length === PAGE_SIZE` is the heuristic for whether a "Next" page
// might exist.
const PAGE_SIZE = 20;

interface MemberListProps {
  orgId: string;
  /** The org's current owner, from `useOrgDetail` -- `null` only for the
   * (unreachable here) system org, which has no members tab. */
  ownerId: string | null;
}

/**
 * Members tab's member list (orgs-ui-design.md §3.2) -- real members
 * (paginated with the app's Prev/Next pattern, reused from
 * `CocktailSearchResults`; local component state, no URL sync, per the
 * plan) followed by "Pending" rows for outstanding invites.
 *
 * Pending invites render unpaginated below the real members -- pending
 * counts are expected to be small relative to a full member roster, so a
 * second Prev/Next control here would be more UI than the data warrants.
 */
export function MemberList({ orgId, ownerId }: MemberListProps) {
  const [page, setPage] = useState(1);
  const { members, isLoading, isServingFromCache, isReady } = useOrgMembers(orgId, page);
  const { data: pendingInvites } = useOrgPendingInvites(orgId);
  const viewerId = useAuthStore((s) => s.user?.id);
  const viewerIsOwner = Boolean(ownerId) && viewerId === ownerId;

  // isReady mirrors useOrgDetail/useOrgsSummary's convention (isSuccess ||
  // isServingFromCache) -- once a genuinely-failed page-1 fetch is being
  // served from the Dexie cache, this renders the cached rows immediately
  // instead of the skeleton or error text below.
  if (isLoading && !isReady) {
    return (
      <div role="status" aria-label="Loading members" className="flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (!isReady) {
    return <p className="text-sm text-destructive-text">Couldn&apos;t load members.</p>;
  }

  return (
    <div className="flex flex-col gap-1">
      {isServingFromCache && (
        <p className="text-sm text-muted-foreground">You&apos;re offline — showing cached members.</p>
      )}
      {members.length === 0 && page === 1 ? (
        <p className="text-sm text-muted-foreground">No members yet.</p>
      ) : (
        members.map((member) => (
          <MemberListRow
            key={member.user_id}
            orgId={orgId}
            member={member}
            isOwner={member.user_id === ownerId}
            viewerIsOwner={viewerIsOwner}
            isCurrentUser={member.user_id === viewerId}
          />
        ))
      )}

      {pendingInvites && pendingInvites.length > 0 && (
        <div className="flex flex-col gap-1 border-t border-border pt-2">
          {pendingInvites.map((invite) => (
            <div
              key={invite.id}
              className="flex items-center justify-between gap-3 py-2 text-muted-foreground"
            >
              <span className="text-sm">{invite.invited_username}</span>
              <span className="text-xs font-medium">Pending</span>
            </div>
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
          // only page 1 is ever cached (orgs-ui-design.md §6), so there's
          // nothing to page into while offline, mirroring
          // CocktailSearchResults' `nextDisabled`.
          disabled={members.length < PAGE_SIZE || isServingFromCache}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
