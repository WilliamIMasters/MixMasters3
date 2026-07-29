export type Role = "bartender" | "supervisor" | "manager";

const ROLE_RANK: Record<Role, number> = {
  bartender: 0,
  supervisor: 1,
  manager: 2,
};

/** Mirrors api::authz::Role's ordering (Bartender < Supervisor < Manager). */
export function roleAtLeast(role: string | null | undefined, min: Role): boolean {
  if (!role || !(role in ROLE_RANK)) {
    return false;
  }
  return ROLE_RANK[role as Role] >= ROLE_RANK[min];
}
