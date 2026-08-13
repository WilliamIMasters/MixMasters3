"use client";

import { Users } from "lucide-react";

import { CreateOrgDialog } from "@/components/orgs/create-org-dialog";
import { InviteNotificationCard } from "@/components/orgs/invite-notification-card";
import { OrgCard, OrgCardSkeleton } from "@/components/orgs/org-card";
import { useMyInvites } from "@/hooks/use-my-invites";
import { useOrgsSummary } from "@/hooks/use-orgs-summary";

/**
 * Orgs List screen (orgs-ui-design.md §2, replaces the old bare-bones page
 * that rendered `useMyOrgs` inline). Structure per §2.1: header with an
 * always-visible Create Org action -> invite notification cards -> org card
 * grid -> one of two empty states.
 *
 * Loading/ready state is driven by `useOrgsSummary`'s `isReady`
 * (isSuccess || isServingFromCache, orgs-ui-design.md §6/§2.2): once a
 * Dexie-cached copy is being served after a genuine network failure, the
 * page renders the cached org grid immediately instead of a skeleton or an
 * error message -- "No skeleton flash for cached/offline-viewed orgs."
 */
export default function OrgsPage() {
  const { orgs, isLoading: orgsLoading, isError: orgsError, isServingFromCache, isReady: orgsReady } = useOrgsSummary();
  const { data: invites, isLoading: invitesLoading } = useMyInvites();

  const hasOrgs = orgs.length > 0;
  const hasInvites = (invites?.length ?? 0) > 0;
  // Wait on both queries before choosing an empty-state copy -- §2.5's two
  // rows read very differently ("Create Org CTA" vs. "your orgs will
  // appear once you accept"), so picking one before invites has loaded
  // would flash the wrong message for most first-time visitors.
  const showEmptyNoInvites = orgsReady && !invitesLoading && !hasOrgs && !hasInvites;
  const showEmptyWithInvites = orgsReady && !invitesLoading && !hasOrgs && hasInvites;

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Orgs</h1>
        <CreateOrgDialog />
      </div>

      {hasInvites && (
        <div className="flex flex-col gap-3">
          {invites!.map((invite) => (
            <InviteNotificationCard key={invite.id} invite={invite} />
          ))}
        </div>
      )}

      {orgsLoading && !orgsReady && (
        <div role="status" aria-label="Loading orgs" className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <OrgCardSkeleton key={i} />
          ))}
        </div>
      )}

      {orgsError && !isServingFromCache && (
        <p className="text-sm text-destructive-text">Couldn&apos;t load your orgs.</p>
      )}

      {isServingFromCache && (
        <p className="text-sm text-muted-foreground">
          You&apos;re offline — showing your last cached orgs.
        </p>
      )}

      {showEmptyNoInvites && (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <Users className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">You&apos;re not part of any orgs yet.</p>
          <CreateOrgDialog triggerLabel="Create your first org" />
        </div>
      )}

      {showEmptyWithInvites && (
        <p className="text-sm text-muted-foreground">
          You&apos;ll see your orgs here once you accept an invite above.
        </p>
      )}

      {orgsReady && hasOrgs && (
        <div className="grid gap-3 sm:grid-cols-2">
          {orgs.map((org) => (
            <OrgCard key={org.org_id} org={org} />
          ))}
        </div>
      )}
    </div>
  );
}
