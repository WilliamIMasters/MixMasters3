import Dexie, { type Table } from "dexie";

import type { components } from "@/generated";

export interface IngredientRow {
  id: string;
  name: string;
  parent_id: string | null;
  category: string;
  description: string | null;
}

// Reused directly from the generated API contract rather than a hand-rolled
// parallel type -- the response already carries the full ingredient line
// array, so there's nothing to denormalize.
export type CachedCocktail = components["schemas"]["CocktailResponse"];

// Which cocktail ids belonged to the last successful fetch for a given
// scope ("mine" | "all" | `org:${orgId}`) -- see lib/cocktail-search-cache.ts.
// Kept separate from `cocktails` so the same cocktail object isn't
// duplicated across scopes that both happen to include it.
export interface CachedCocktailSearchScope {
  cacheKey: string;
  ids: string[];
  cachedAt: number;
}

// Reused directly from the generated API contract, same convention as
// `CachedCocktail` above -- see orgs-ui-design.md §6 Offline Behaviour.
export type OrgSummary = components["schemas"]["OrgSummaryResponse"];
export type OrgDetail = components["schemas"]["OrgDetailResponse"];
export type OrgMember = components["schemas"]["MemberListItemResponse"];
export type MenuListItem = components["schemas"]["MenuListItemResponse"];

// Page-1-only snapshot of a single org's member list. Unlike
// `cocktailSearchCache`, there's no shared pool to dedupe against here --
// member/collection rows aren't reused across orgs the way cocktails are
// reused across search scopes -- so each org's page-1 rows are just stored
// as-is, keyed by `orgId`.
export interface CachedOrgMembersPage {
  orgId: string;
  items: OrgMember[];
  cachedAt: number;
}

// Same shape as `CachedOrgMembersPage`, for the Menus tab's page-1 rows.
export interface CachedOrgCollectionsPage {
  orgId: string;
  items: MenuListItem[];
  cachedAt: number;
}

export class AppDB extends Dexie {
  ingredients!: Table<IngredientRow, string>;
  cocktails!: Table<CachedCocktail, string>;
  cocktailSearchCache!: Table<CachedCocktailSearchScope, string>;
  orgSummaries!: Table<OrgSummary, string>;
  orgDetails!: Table<OrgDetail, string>;
  orgMembersCache!: Table<CachedOrgMembersPage, string>;
  orgCollectionsCache!: Table<CachedOrgCollectionsPage, string>;

  constructor() {
    super("cocktail-spec-app");
    // v1 scope: ingredient catalog cache only (milestone 8).
    this.version(1).stores({
      ingredients: "id, parent_id, name",
    });
    // v2 (milestone 10): the cocktail half of the read-through cache --
    // recently-fetched cocktails (shared pool, keyed by id) plus which ids
    // belonged to which scope's last successful search.
    this.version(2).stores({
      ingredients: "id, parent_id, name",
      cocktails: "id",
      cocktailSearchCache: "cacheKey",
    });
    // v3 (orgs-ui milestone G): the Orgs List / Org Detail read-through
    // cache -- `GET /orgs/summary` (keyed by `org_id`), `GET /orgs/{id}`
    // (keyed by `id`), and page-1-only snapshots of the Members/Menus tabs
    // (keyed by `orgId`; see `CachedOrgMembersPage` above for why page > 1
    // isn't cached).
    this.version(3).stores({
      ingredients: "id, parent_id, name",
      cocktails: "id",
      cocktailSearchCache: "cacheKey",
      orgSummaries: "org_id",
      orgDetails: "id",
      orgMembersCache: "orgId",
      orgCollectionsCache: "orgId",
    });
  }
}

export const appDB = new AppDB();
