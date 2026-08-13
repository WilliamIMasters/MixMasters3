"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAcceptInvite } from "@/hooks/use-accept-invite";
import { useDeclineInvite } from "@/hooks/use-decline-invite";
import { useOnlineStatus } from "@/hooks/use-online-status";
import type { components } from "@/generated";

type PendingInvite = components["schemas"]["PendingInviteResponse"];

interface InviteResponseDialogProps {
  invite: PendingInvite;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Modal triggered from `InviteNotificationCard` (orgs-ui-design.md §2.4).
 * No role is shown -- every invite joins as bartender, so there's nothing
 * role-specific to decide here. Accept/Decline are both final (no
 * confirm-a-confirm step); each closes the dialog on success. On failure,
 * the mutation's own error renders inline instead of closing, since the
 * user is mid-flow.
 *
 * On success there's deliberately no toast: this codebase has no toast
 * infrastructure yet, and building one to satisfy the design doc's one
 * throwaway mention of it is out of scope for closing a dialog. The invite
 * card disappearing (Milestone C's optimistic removal from
 * `["orgs","invites","mine"]`) and the new org card appearing via the
 * `["orgs","summary"]` refetch on accept IS the success feedback.
 */
export function InviteResponseDialog({ invite, open, onOpenChange }: InviteResponseDialogProps) {
  const acceptInvite = useAcceptInvite();
  const declineInvite = useDeclineInvite();
  const isOnline = useOnlineStatus();

  const pending = acceptInvite.isPending || declineInvite.isPending;
  const error = acceptInvite.error ?? declineInvite.error;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{invite.org_name}</DialogTitle>
          <DialogDescription>Invited by {invite.invited_by_username}</DialogDescription>
        </DialogHeader>
        {!isOnline && (
          <p className="text-sm text-muted-foreground">You&apos;re offline — connect to respond to this invite.</p>
        )}
        {error && <p className="text-sm text-destructive-text">{error.message}</p>}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={pending || !isOnline}
            onClick={() => {
              declineInvite.mutate(invite.id, { onSuccess: () => onOpenChange(false) });
            }}
          >
            {declineInvite.isPending ? "Declining…" : "Decline"}
          </Button>
          <Button
            type="button"
            disabled={pending || !isOnline}
            onClick={() => {
              acceptInvite.mutate(invite.id, { onSuccess: () => onOpenChange(false) });
            }}
          >
            {acceptInvite.isPending ? "Accepting…" : "Accept"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
