import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";

import type { MenuListItem, OrgDetail, OrgMember, OrgSummary } from "./db";
import { appDB } from "./db";
import {
  readCachedOrgCollections,
  readCachedOrgDetail,
  readCachedOrgMembers,
  readCachedOrgSummaries,
  writeOrgCollectionsCache,
  writeOrgDetailCache,
  writeOrgMembersCache,
  writeOrgSummariesCache,
} from "./org-cache";

function orgSummary(orgId: string, name: string): OrgSummary {
  return { org_id: orgId, org_name: name, role: "manager", member_count: 1, menu_count: 0 };
}

function orgDetail(id: string, name: string): OrgDetail {
  return {
    id,
    name,
    description: null,
    invite_code: "ABC123",
    created_at: "2026-01-01T00:00:00Z",
    owner_id: "u1",
    member_count: 1,
    menu_count: 0,
    unassigned_cocktail_count: 0,
  };
}

function member(userId: string): OrgMember {
  return { user_id: userId, username: `user-${userId}`, role: "bartender", joined_at: "2026-01-01T00:00:00Z" };
}

function menu(id: string, orgId: string): MenuListItem {
  return { id, org_id: orgId, name: "Classics", description: null, cocktail_count: 0, created_at: "2026-01-01T00:00:00Z" };
}

describe("org-cache", () => {
  beforeEach(async () => {
    await appDB.orgSummaries.clear();
    await appDB.orgDetails.clear();
    await appDB.orgMembersCache.clear();
    await appDB.orgCollectionsCache.clear();
  });

  describe("orgSummaries", () => {
    it("returns null when nothing has been cached yet", async () => {
      expect(await readCachedOrgSummaries()).toBeNull();
    });

    it("round-trips a written set of summaries", async () => {
      const summaries = [orgSummary("org-1", "Test Bar"), orgSummary("org-2", "Other Bar")];
      await writeOrgSummariesCache(summaries);

      expect(await readCachedOrgSummaries()).toEqual(summaries);
    });

    it("fully replaces the previous set on a subsequent write, not merges", async () => {
      await writeOrgSummariesCache([orgSummary("org-1", "Test Bar")]);
      await writeOrgSummariesCache([orgSummary("org-2", "Other Bar")]);

      expect(await readCachedOrgSummaries()).toEqual([orgSummary("org-2", "Other Bar")]);
    });
  });

  describe("orgDetails", () => {
    it("returns null when nothing has been cached yet for that orgId", async () => {
      expect(await readCachedOrgDetail("org-1")).toBeNull();
    });

    it("round-trips a written org detail, keyed by its own id", async () => {
      const detail = orgDetail("org-1", "Test Bar");
      await writeOrgDetailCache(detail);

      expect(await readCachedOrgDetail("org-1")).toEqual(detail);
    });

    it("does not disturb a different org's cached detail", async () => {
      await writeOrgDetailCache(orgDetail("org-1", "Test Bar"));
      await writeOrgDetailCache(orgDetail("org-2", "Other Bar"));

      expect(await readCachedOrgDetail("org-1")).toEqual(orgDetail("org-1", "Test Bar"));
      expect(await readCachedOrgDetail("org-2")).toEqual(orgDetail("org-2", "Other Bar"));
    });
  });

  describe("orgMembersCache", () => {
    it("returns null when nothing has been cached yet for that orgId", async () => {
      expect(await readCachedOrgMembers("org-1")).toBeNull();
    });

    it("round-trips a written page-1 member list", async () => {
      const members = [member("u1"), member("u2")];
      await writeOrgMembersCache("org-1", members);

      expect(await readCachedOrgMembers("org-1")).toEqual(members);
    });

    it("writing one org's members does not evict another org's cached rows", async () => {
      await writeOrgMembersCache("org-1", [member("u1")]);
      await writeOrgMembersCache("org-2", [member("u2")]);

      expect(await readCachedOrgMembers("org-1")).toEqual([member("u1")]);
      expect(await readCachedOrgMembers("org-2")).toEqual([member("u2")]);
    });

    it("replaces an org's own cached page on a subsequent write", async () => {
      await writeOrgMembersCache("org-1", [member("u1")]);
      await writeOrgMembersCache("org-1", [member("u1"), member("u2")]);

      expect(await readCachedOrgMembers("org-1")).toEqual([member("u1"), member("u2")]);
    });
  });

  describe("orgCollectionsCache", () => {
    it("returns null when nothing has been cached yet for that orgId", async () => {
      expect(await readCachedOrgCollections("org-1")).toBeNull();
    });

    it("round-trips a written page-1 menu list", async () => {
      const menus = [menu("m1", "org-1")];
      await writeOrgCollectionsCache("org-1", menus);

      expect(await readCachedOrgCollections("org-1")).toEqual(menus);
    });

    it("writing one org's menus does not evict another org's cached rows", async () => {
      await writeOrgCollectionsCache("org-1", [menu("m1", "org-1")]);
      await writeOrgCollectionsCache("org-2", [menu("m2", "org-2")]);

      expect(await readCachedOrgCollections("org-1")).toEqual([menu("m1", "org-1")]);
      expect(await readCachedOrgCollections("org-2")).toEqual([menu("m2", "org-2")]);
    });
  });
});
