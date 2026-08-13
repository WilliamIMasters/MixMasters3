"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useTransferOwnership } from "@/hooks/use-transfer-ownership";
import type { components } from "@/generated";

type OrgMember = components["schemas"]["OrgMemberResponse"];

/**
 * "Make Owner" action on a non-owner member's row (orgs-ui-design.md §3.2
 * Ownership Model) -- simpler than a separate global entry point, per the
 * plan's explicit recommendation. The parent (`MemberListRow`) only renders
 * this when the *viewer* is the current owner and the *row* isn't already
 * the owner's own; the "omit when the owner is the org's only member" rule
 * falls out naturally from that placement -- there's simply no non-owner
 * row to attach the action to when there's nobody else to promote, so no
 * separate member-count check is needed here.
 *
 * This is the one place in this feature a plain "are you sure" step is
 * warranted (§3.2: "high-stakes, immediate action, not reversible by undo")
 * -- everywhere else in orgs-ui skips the extra confirmation click.
 */
export function TransferOwnershipDialog({ orgId, member }: { orgId: string; member: OrgMember }) {
  const [open, setOpen] = useState(false);
  const transferOwnership = useTransferOwnership(orgId);
  const isOnline = useOnlineStatus();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      transferOwnership.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>Make Owner</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer ownership?</DialogTitle>
          <DialogDescription>
            This member becomes the org&apos;s owner
            {member.role !== "manager" ? ", and is promoted to manager" : ""}. You keep your manager role but lose
            ownership -- the new owner would need to transfer it back to reverse this.
          </DialogDescription>
        </DialogHeader>
        {!isOnline && (
          <p className="text-sm text-muted-foreground">You&apos;re offline — connect to transfer ownership.</p>
        )}
        {transferOwnership.isError && (
          <p className="text-sm text-destructive-text">{transferOwnership.error.message}</p>
        )}
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
          <Button
            type="button"
            disabled={transferOwnership.isPending || !isOnline}
            onClick={() => {
              transferOwnership.mutate(member.user_id, { onSuccess: () => setOpen(false) });
            }}
          >
            {transferOwnership.isPending ? "Transferring…" : "Transfer ownership"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
