"use client";

import { Skeleton } from "@/components/ui/skeleton";
import type { components } from "@/generated";

type OrgDetail = components["schemas"]["OrgDetailResponse"];

function countLabel(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

/**
 * Org Detail screen's header (orgs-ui-design.md §3.1) -- org name as a
 * large page-level heading, plus a compact metadata row (description,
 * member count, menu count, created date) beneath it. Always visible, not
 * part of the Members/Menus tabs rendered below it. No org-level primary
 * action lives here per §3.1 -- actions belong to their respective tab.
 */
export function OrgDetailHeader({ org }: { org: OrgDetail }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold">{org.name}</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {org.description && <span>{org.description}</span>}
        <span>{countLabel(org.member_count, "member", "members")}</span>
        <span>{countLabel(org.menu_count, "menu", "menus")}</span>
        <span>Created {formatDate(org.created_at)}</span>
      </div>
    </div>
  );
}

/** Loading placeholder for `OrgDetailHeader` while `useOrgDetail` streams
 * in (orgs-ui-design.md §3.1 notes the header "can render instantly from
 * the list's cached summary" -- that cache-priming is Milestone G's
 * offline-caching concern, not built here, so this skeleton covers the gap
 * in the meantime). */
export function OrgDetailHeaderSkeleton() {
  return (
    <div className="flex flex-col gap-2" role="status" aria-label="Loading org">
      <Skeleton className="h-8 w-1/2" />
      <div className="flex gap-4">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-32" />
      </div>
    </div>
  );
}
