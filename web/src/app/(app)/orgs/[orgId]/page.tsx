"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { CreateMenuButton } from "@/components/orgs/create-menu-button";
import { MemberInviteBar } from "@/components/orgs/member-invite-bar";
import { MemberList } from "@/components/orgs/member-list";
import { MenuList } from "@/components/orgs/menu-list";
import { OrgDetailHeader, OrgDetailHeaderSkeleton } from "@/components/orgs/org-detail-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useOrgDetail } from "@/hooks/use-org-detail";
import { useAuthStore } from "@/lib/auth-store";

type TabValue = "members" | "menus";

function tabFromParam(value: string | null): TabValue {
  return value === "menus" ? "menus" : "members";
}

/**
 * Org Detail screen (orgs-ui-design.md §3) -- header (§3.1) always visible
 * above `Tabs` (Members | Menus, §3.2), tab selection synced to `?tab=` in
 * the URL (defaults to "members") following the same
 * useSearchParams/router.replace shape as `useCocktailSearchParams`.
 */
export default function OrgDetailPage() {
  const params = useParams<{ orgId: string }>();
  const orgId = params.orgId;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = tabFromParam(searchParams.get("tab"));

  const setCurrentOrgId = useAuthStore((s) => s.setCurrentOrgId);
  const { org, isLoading, isServingFromCache, isReady } = useOrgDetail(orgId);

  // Visiting an org's detail page always makes it the active org context
  // for org-scoped actions elsewhere (cocktail creation via RoleGate/
  // useCurrentRole/CocktailForm) -- this replaces OrgSwitcher's role now
  // that it's being removed (E2). Deliberately unconditional, not "only if
  // unset" like OrgSwitcher's old auto-select-first-org behavior: the whole
  // point of navigating here is to make THIS org the active one, even if a
  // different org was previously selected.
  useEffect(() => {
    setCurrentOrgId(orgId);
  }, [orgId, setCurrentOrgId]);

  function handleTabChange(value: unknown) {
    const nextTab = tabFromParam(value as string);
    router.replace(`${pathname}?tab=${nextTab}`);
  }

  // isReady (isSuccess || isServingFromCache, orgs-ui-design.md §6/§3.1):
  // once a genuinely-failed fetch is being served from the Dexie cache
  // instead, this renders the cached header immediately rather than a
  // skeleton or the error message below -- "No skeleton flash for
  // cached/offline-viewed orgs."
  if (isLoading && !isReady) {
    return <OrgDetailHeaderSkeleton />;
  }

  if (!isReady || !org) {
    return (
      <p className="text-sm text-destructive-text">
        Couldn&apos;t load this org — check the link or your access.
      </p>
    );
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <OrgDetailHeader org={org} />
      {isServingFromCache && (
        <p className="text-sm text-muted-foreground">
          You&apos;re offline — showing the last cached view of this org.
        </p>
      )}

      <Tabs value={tab} onValueChange={handleTabChange}>
        <TabsList variant="line">
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="menus">Menus</TabsTrigger>
        </TabsList>

        <TabsContent value="members" className="flex flex-col gap-4 pt-4">
          <MemberInviteBar orgId={orgId} />
          <MemberList orgId={orgId} ownerId={org.owner_id ?? null} />
        </TabsContent>

        <TabsContent value="menus" className="flex flex-col gap-4 pt-4">
          <div className="flex justify-end">
            <CreateMenuButton orgId={orgId} />
          </div>
          <MenuList orgId={orgId} unassignedCount={org.unassigned_cocktail_count} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
