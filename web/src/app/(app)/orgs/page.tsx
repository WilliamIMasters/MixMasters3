"use client";

import { Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyOrgs } from "@/hooks/use-my-orgs";

function roleLabel(role: string): string {
  return role.length > 0 ? role.charAt(0).toUpperCase() + role.slice(1) : role;
}

export default function MyOrgsPage() {
  const { data: orgs, isLoading, isError } = useMyOrgs();

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      {isLoading && (
        <div role="status" aria-label="Loading orgs" className="flex flex-col gap-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <Skeleton className="h-5 w-1/3" />
                  <Skeleton className="h-5 w-16 rounded-sm" />
                </CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
      {isError && <p className="text-sm text-destructive-text">Couldn&apos;t load your orgs.</p>}

      {orgs && orgs.length === 0 && (
        <div className="flex flex-col items-center gap-2 py-12 text-center">
          <Users className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">You&apos;re not part of any org yet.</p>
        </div>
      )}

      {orgs && orgs.length > 0 && (
        <div className="flex flex-col gap-3">
          {orgs.map((org) => (
            <Card key={org.org_id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between gap-2">
                  <span>{org.org_name}</span>
                  <Badge>{roleLabel(org.role)}</Badge>
                </CardTitle>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
