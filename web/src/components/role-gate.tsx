"use client";

import { useCurrentRole } from "@/hooks/use-current-role";
import { roleAtLeast, type Role } from "@/lib/roles";

/** Renders `children` only if the caller's role in the current org is at
 * least `minRole` -- e.g. a bartender never sees an edit/delete control. */
export function RoleGate({
  minRole,
  children,
}: {
  minRole: Role;
  children: React.ReactNode;
}) {
  const role = useCurrentRole();
  if (!roleAtLeast(role, minRole)) {
    return null;
  }
  return <>{children}</>;
}
