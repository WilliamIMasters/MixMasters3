import { appDB, type CachedOrgCollectionsPage, type CachedOrgMembersPage, type MenuListItem, type OrgDetail, type OrgMember, type OrgSummary } from "./db";

/**
 * `null` means "never cached" (as opposed to "cached as empty"). For
 * `orgSummaries` these two states collapse into the same thing -- a user
 * legitimately down to zero org memberships while their last-known state
 * was cached would read back as `null`, same as never having cached
 * anything -- a deliberately accepted edge case; a marker row to
 * disambiguate it isn't worth the extra table for how rare "offline with
 * zero orgs" is.
 */
export async function readCachedOrgSummaries(): Promise<OrgSummary[] | null> {
  const rows = await appDB.orgSummaries.toArray();
  return rows.length > 0 ? rows : null;
}

export async function writeOrgSummariesCache(items: OrgSummary[]): Promise<void> {
  await appDB.transaction("rw", appDB.orgSummaries, async () => {
    // Full replace, not a merge -- unlike cocktails' per-scope shared pool,
    // orgSummaries is always the user's *entire* org list in one response,
    // so a stale row here (e.g. an org the user has since left) should not
    // survive a fresh successful fetch.
    await appDB.orgSummaries.clear();
    await appDB.orgSummaries.bulkPut(items);
  });
}

export async function readCachedOrgDetail(orgId: string): Promise<OrgDetail | null> {
  const row = await appDB.orgDetails.get(orgId);
  return row ?? null;
}

export async function writeOrgDetailCache(detail: OrgDetail): Promise<void> {
  await appDB.orgDetails.put(detail);
}

export async function readCachedOrgMembers(orgId: string): Promise<OrgMember[] | null> {
  const row = await appDB.orgMembersCache.get(orgId);
  return row ? row.items : null;
}

export async function writeOrgMembersCache(orgId: string, items: OrgMember[]): Promise<void> {
  const row: CachedOrgMembersPage = { orgId, items, cachedAt: Date.now() };
  await appDB.orgMembersCache.put(row);
}

export async function readCachedOrgCollections(orgId: string): Promise<MenuListItem[] | null> {
  const row = await appDB.orgCollectionsCache.get(orgId);
  return row ? row.items : null;
}

export async function writeOrgCollectionsCache(orgId: string, items: MenuListItem[]): Promise<void> {
  const row: CachedOrgCollectionsPage = { orgId, items, cachedAt: Date.now() };
  await appDB.orgCollectionsCache.put(row);
}
