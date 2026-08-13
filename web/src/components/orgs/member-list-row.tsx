"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { TransferOwnershipDialog } from "@/components/orgs/transfer-ownership-dialog";
import { useCurrentRole } from "@/hooks/use-current-role";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useRemoveMember } from "@/hooks/use-remove-member";
import { useUpdateMemberRole } from "@/hooks/use-update-member-role";
import type { components } from "@/generated";
import { roleAtLeast, type Role } from "@/lib/roles";

type OrgMember = components["schemas"]["OrgMemberResponse"];

const ROLE_OPTIONS: Role[] = ["bartender", "supervisor", "manager"];
const ROLE_OPTION_SET = new Set<string>(ROLE_OPTIONS);

function roleBadgeVariant(role: string): "bartender" | "supervisor" | "manager" | "default" {
  return ROLE_OPTION_SET.has(role) ? (role as "bartender" | "supervisor" | "manager") : "default";
}

function roleLabel(role: string): string {
  return role.length > 0 ? role.charAt(0).toUpperCase() + role.slice(1) : role;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

interface MemberListRowProps {
  orgId: string;
  member: OrgMember;
  /** Whether `member` is the org's owner. */
  isOwner: boolean;
  /** Whether the *viewer* (not this row) currently holds ownership --
   * drives whether a "Make Owner" action renders on this row. */
  viewerIsOwner: boolean;
}

/**
 * One row per org member (orgs-ui-design.md §3.2). There's no
 * avatar/display-name field on `OrgMemberResponse` beyond `user_id` --
 * rendered as-is rather than inventing a display name.
 *
 * Role renders as an editable `Select` for managers, a static `Badge` for
 * everyone else. This branches on `useCurrentRole` directly rather than
 * wrapping in `RoleGate`, because unlike RoleGate's usual "absent, not
 * disabled" rule, a non-manager still needs to SEE the role (as a badge) --
 * there's no case here where the control should vanish outright.
 *
 * Ownership guard (§3.2 Ownership Model, read closely): the backend already
 * 403s any attempt to change-role/remove the org's owner, for ANY manager
 * -- not just the owner acting on themself -- so this component's job is
 * only the UX layer explaining that rejection ahead of time. On the
 * owner's row specifically, the role control and Remove button render
 * disabled (not absent -- a deliberate, explicit exception to the app's
 * normal role-gating convention, see docs/design-system.md's Interactive
 * States table) wrapped in a `Tooltip` pointing at Transfer Ownership. The
 * disabled control is wrapped in a focusable/hoverable `<span>` for the
 * TooltipTrigger, since the control's own `disabled` attribute would
 * otherwise block the hover/focus events a tooltip needs to appear.
 *
 * Offline gating (orgs-ui-design.md §6) composes with, rather than
 * replaces, the ownership guard above: the owner's row stays disabled with
 * its ownership tooltip regardless of connectivity (that restriction holds
 * even online), while a *non-owner* row additionally goes disabled -- with
 * its own "you're offline" tooltip -- once `useOnlineStatus()` is false.
 * Exactly one tooltip ever renders per control, so the two copies never
 * visually compete.
 */
export function MemberListRow({ orgId, member, isOwner, viewerIsOwner }: MemberListRowProps) {
  const currentRole = useCurrentRole();
  const isManager = roleAtLeast(currentRole, "manager");
  const updateRole = useUpdateMemberRole(orgId);
  const removeMember = useRemoveMember(orgId);
  const isOnline = useOnlineStatus();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-2 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm">{member.user_id}</span>
        {isOwner && <Badge variant="owner">Owner</Badge>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted-foreground">Joined {formatDate(member.joined_at)}</span>

        {isManager ? (
          isOwner ? (
            <Tooltip>
              <TooltipTrigger render={<span tabIndex={0} className="inline-flex" />}>
                <Select
                  value={member.role}
                  items={ROLE_OPTIONS.map((role) => ({ value: role, label: roleLabel(role) }))}
                  disabled
                >
                  <SelectTrigger size="sm" disabled aria-label={`Role for ${member.user_id}`}>
                    <SelectValue />
                  </SelectTrigger>
                </Select>
              </TooltipTrigger>
              <TooltipContent>Transfer ownership to change the owner&apos;s role</TooltipContent>
            </Tooltip>
          ) : !isOnline ? (
            <Tooltip>
              <TooltipTrigger render={<span tabIndex={0} className="inline-flex" />}>
                <Select
                  value={member.role}
                  items={ROLE_OPTIONS.map((role) => ({ value: role, label: roleLabel(role) }))}
                  disabled
                >
                  <SelectTrigger size="sm" disabled aria-label={`Role for ${member.user_id}`}>
                    <SelectValue />
                  </SelectTrigger>
                </Select>
              </TooltipTrigger>
              <TooltipContent>You&apos;re offline — connect to change roles</TooltipContent>
            </Tooltip>
          ) : (
            <Select
              value={member.role}
              onValueChange={(value) => updateRole.mutate({ userId: member.user_id, role: value as string })}
              items={ROLE_OPTIONS.map((role) => ({ value: role, label: roleLabel(role) }))}
            >
              <SelectTrigger size="sm" aria-label={`Role for ${member.user_id}`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((role) => (
                  <SelectItem key={role} value={role}>
                    {roleLabel(role)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )
        ) : (
          <Badge variant={roleBadgeVariant(member.role)}>{roleLabel(member.role)}</Badge>
        )}

        {isManager &&
          (isOwner ? (
            <Tooltip>
              <TooltipTrigger render={<span tabIndex={0} className="inline-flex" />}>
                <Button type="button" variant="destructive" size="sm" disabled>
                  Remove
                </Button>
              </TooltipTrigger>
              <TooltipContent>Transfer ownership before removing the owner</TooltipContent>
            </Tooltip>
          ) : !isOnline ? (
            <Tooltip>
              <TooltipTrigger render={<span tabIndex={0} className="inline-flex" />}>
                <Button type="button" variant="destructive" size="sm" disabled>
                  Remove
                </Button>
              </TooltipTrigger>
              <TooltipContent>You&apos;re offline — connect to remove members</TooltipContent>
            </Tooltip>
          ) : (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={removeMember.isPending}
              onClick={() => removeMember.mutate(member.user_id)}
            >
              {removeMember.isPending ? "Removing…" : "Remove"}
            </Button>
          ))}

        {viewerIsOwner && !isOwner && <TransferOwnershipDialog orgId={orgId} member={member} />}
      </div>
    </div>
  );
}
