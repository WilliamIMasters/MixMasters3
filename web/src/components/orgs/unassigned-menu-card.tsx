"use client";

import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function cocktailCountLabel(count: number): string {
  return `${count} ${count === 1 ? "cocktail" : "cocktails"}`;
}

/**
 * Virtual "Unsorted" entry in the Menus tab, representing org cocktails with
 * no real collection assigned -- not backed by a `collections` row, so it
 * links to the sentinel route `/orgs/[orgId]/menus/unassigned` rather than a
 * real menu id. Mirrors `MenuListItem`'s Card-in-Link pattern so it reads as
 * just another menu card, only shown when there's actually a cocktail in it
 * (the caller gates on `count > 0`).
 */
export function UnassignedMenuCard({ orgId, count }: { orgId: string; count: number }) {
  return (
    <Link
      href={`/orgs/${orgId}/menus/unassigned`}
      className="rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
    >
      <Card className="transition-colors duration-(--duration-fast) hover:ring-ring/40">
        <CardHeader>
          <CardTitle>Unsorted</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
          <p>Cocktails not on any menu</p>
          <span>{cocktailCountLabel(count)}</span>
        </CardContent>
      </Card>
    </Link>
  );
}
