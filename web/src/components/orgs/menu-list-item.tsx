"use client";

import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { components } from "@/generated";

type MenuListItem = components["schemas"]["MenuListItemResponse"];

function cocktailCountLabel(count: number): string {
  return `${count} ${count === 1 ? "cocktail" : "cocktails"}`;
}

/**
 * One item in the Menus tab list (orgs-ui-design.md §3.2 Menus Tab): name,
 * description (if any), cocktail count. The whole card is a single `Link`
 * to `/orgs/[orgId]/menus/[menuId]`, following the same Card-wrapped-in-Link
 * pattern as `OrgCard`.
 *
 * That detail route is deliberately **not built** as part of this
 * milestone -- §3.2 explicitly calls it "a separate screen outside this
 * doc's scope." The link is live now and will 404 until a future milestone
 * adds the route; that's an intentional, known gap, not something this
 * component works around.
 */
export function MenuListItem({ orgId, menu }: { orgId: string; menu: MenuListItem }) {
  return (
    <Link
      href={`/orgs/${orgId}/menus/${menu.id}`}
      className="rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
    >
      <Card className="transition-colors duration-(--duration-fast) hover:ring-ring/40">
        <CardHeader>
          <CardTitle>{menu.name}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
          {menu.description && <p>{menu.description}</p>}
          <span>{cocktailCountLabel(menu.cocktail_count)}</span>
        </CardContent>
      </Card>
    </Link>
  );
}
