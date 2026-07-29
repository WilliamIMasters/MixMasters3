"use client";

import { useEffect } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMyOrgs } from "@/hooks/use-my-orgs";
import { useAuthStore } from "@/lib/auth-store";

export function OrgSwitcher() {
  const { data: orgs, isLoading } = useMyOrgs();
  const currentOrgId = useAuthStore((s) => s.currentOrgId);
  const setCurrentOrgId = useAuthStore((s) => s.setCurrentOrgId);

  useEffect(() => {
    if (!currentOrgId && orgs && orgs.length > 0) {
      setCurrentOrgId(orgs[0].org_id);
    }
  }, [currentOrgId, orgs, setCurrentOrgId]);

  if (isLoading || !orgs || orgs.length === 0) {
    return null;
  }

  return (
    <Select
      value={currentOrgId ?? undefined}
      onValueChange={(value) => setCurrentOrgId(value as string)}
      items={orgs.map((org) => ({ value: org.org_id, label: org.org_name }))}
    >
      <SelectTrigger aria-label="Switch organisation">
        <SelectValue placeholder="Select an org" />
      </SelectTrigger>
      <SelectContent>
        {orgs.map((org) => (
          <SelectItem key={org.org_id} value={org.org_id}>
            {org.org_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
