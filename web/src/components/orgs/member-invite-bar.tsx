"use client";

import { type FormEvent, useState } from "react";

import { RoleGate } from "@/components/role-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateInvite } from "@/hooks/use-create-invite";
import { useOnlineStatus } from "@/hooks/use-online-status";

/**
 * Members tab's invite input bar (orgs-ui-design.md §3.2) -- wrapped in
 * `RoleGate minRole="manager"` so it's entirely absent (not disabled) for
 * bartender/supervisor, matching the app's established role-gating
 * convention. Single email field + Send Invite -- no role selector, every
 * invitee joins as `bartender` regardless of who sends the invite; role
 * changes happen afterward from the member list's own promote/demote
 * controls.
 */
export function MemberInviteBar({ orgId }: { orgId: string }) {
  return (
    <RoleGate minRole="manager">
      <MemberInviteForm orgId={orgId} />
    </RoleGate>
  );
}

function MemberInviteForm({ orgId }: { orgId: string }) {
  const [email, setEmail] = useState("");
  const createInvite = useCreateInvite(orgId);
  const isOnline = useOnlineStatus();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    createInvite.mutate(trimmed, {
      onSuccess: () => setEmail(""),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <div className="flex items-end gap-2">
        <div className="flex flex-1 flex-col gap-1.5">
          <Label htmlFor="invite-email">Invite by email</Label>
          <Input
            id="invite-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            required
          />
        </div>
        <Button type="submit" disabled={createInvite.isPending || !email.trim() || !isOnline}>
          {createInvite.isPending ? "Sending…" : "Send Invite"}
        </Button>
      </div>
      {!isOnline && (
        <p className="text-sm text-muted-foreground">You&apos;re offline — connect to send invites.</p>
      )}
      {/* Surfaces whatever the backend returns (409 duplicate-pending/
          already-member, 404 no such email) via the shared errorMessage
          helper -- no per-status-code custom copy, the backend's own
          messages are specific enough already. */}
      {createInvite.isError && <p className="text-sm text-destructive-text">{createInvite.error.message}</p>}
    </form>
  );
}
