"use client";

import { useState } from "react";

import { Card, CardContent } from "@/components/ui/card";
import { InviteResponseDialog } from "@/components/orgs/invite-response-dialog";
import type { components } from "@/generated";

type PendingInvite = components["schemas"]["PendingInviteResponse"];

/**
 * One card per pending invite, rendered above the org grid
 * (orgs-ui-design.md §2.3). Clicking opens the `InviteResponseDialog` --
 * it does NOT navigate away from `/orgs`, so this is a `<button>`, not a
 * `Link` like `OrgCard`.
 *
 * The left accent bar is the *other* place (besides the owner badge from
 * Milestone C) this feature spends the app's single accent color
 * (docs/design-system.md's "used sparingly" rule) -- nothing else here
 * should reach for it. Everything else (the "Pending" label included) stays
 * on neutral tokens so "needs action" reads from the accent bar plus the
 * explicit "Pending" text, not from a second accent usage.
 */
export function InviteNotificationCard({ invite }: { invite: PendingInvite }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full rounded-xl text-left outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
      >
        <Card className="border-l-4 border-l-primary transition-colors duration-(--duration-fast) hover:ring-ring/40">
          <CardContent className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium text-foreground">{invite.org_name}</p>
              <p className="text-sm text-muted-foreground">Invited by {invite.invited_by_username}</p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">Pending</span>
          </CardContent>
        </Card>
      </button>
      <InviteResponseDialog invite={invite} open={open} onOpenChange={setOpen} />
    </>
  );
}
