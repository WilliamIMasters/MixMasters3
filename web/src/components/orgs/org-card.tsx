"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { JiggerLine } from "@/components/ui/jigger-line";
import { Skeleton } from "@/components/ui/skeleton";
import type { components } from "@/generated";

type OrgSummary = components["schemas"]["OrgSummaryResponse"];

const ROLE_BADGE_VARIANTS = new Set(["bartender", "supervisor", "manager"]);

function roleBadgeVariant(role: string): "bartender" | "supervisor" | "manager" | "default" {
  return ROLE_BADGE_VARIANTS.has(role) ? (role as "bartender" | "supervisor" | "manager") : "default";
}

function roleLabel(role: string): string {
  return role.length > 0 ? role.charAt(0).toUpperCase() + role.slice(1) : role;
}

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

/**
 * One card per org membership on the Orgs List screen
 * (orgs-ui-design.md §2.2) -- the whole card is a single `Link` to the
 * org's detail route, following the same Card-wrapped-in-Link pattern as
 * `CocktailSearchResults`. The role badge reuses Milestone C's variants
 * directly: the API's lowercase role strings ("bartender"/"supervisor"/
 * "manager") match the badge variant names one-to-one.
 */
export function OrgCard({ org }: { org: OrgSummary }) {
  return (
    <Link
      href={`/orgs/${org.org_id}`}
      className="rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
    >
      <Card className="transition-colors duration-(--duration-fast) hover:ring-ring/40">
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span>{org.org_name}</span>
            <Badge variant={roleBadgeVariant(org.role)}>{roleLabel(org.role)}</Badge>
          </CardTitle>
        </CardHeader>
        <JiggerLine />
        <CardContent className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>{countLabel(org.member_count, "member", "members")}</span>
          <span>{countLabel(org.menu_count, "menu", "menus")}</span>
        </CardContent>
      </Card>
    </Link>
  );
}

/**
 * Loading placeholder for `OrgCard` (orgs-ui-design.md §2.2 "States":
 * "skeleton card (name + two stat placeholders)"), rendered by the `/orgs`
 * page while `useOrgsSummary` is loading.
 */
export function OrgCardSkeleton() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </CardTitle>
      </CardHeader>
      <JiggerLine />
      <CardContent className="flex items-center gap-4">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-16" />
      </CardContent>
    </Card>
  );
}
