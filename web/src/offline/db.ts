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

export class AppDB extends Dexie {
  ingredients!: Table<IngredientRow, string>;
  cocktails!: Table<CachedCocktail, string>;
  cocktailSearchCache!: Table<CachedCocktailSearchScope, string>;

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
  }
}

export const appDB = new AppDB();
