import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";

import type { CachedCocktail } from "./db";
import { appDB } from "./db";
import { readCachedCocktailSearch, writeCocktailSearchCache } from "./cocktail-cache";

function cocktail(id: string, name: string): CachedCocktail {
  return {
    id,
    name,
    tags: [],
    ingredients: [],
    is_classic: false,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };
}

const MINE = [cocktail("1", "A's Drink")];
const ORG = [cocktail("2", "Org Drink")];

describe("cocktail-cache", () => {
  beforeEach(async () => {
    await appDB.cocktails.clear();
    await appDB.cocktailSearchCache.clear();
  });

  it("round-trips a scope's written items", async () => {
    await writeCocktailSearchCache("mine", MINE);
    const cached = await readCachedCocktailSearch("mine");
    expect(cached).toEqual(MINE);
  });

  it("returns null when nothing has been cached yet for a cacheKey", async () => {
    const cached = await readCachedCocktailSearch("mine");
    expect(cached).toBeNull();
  });

  it("writing one scope does not evict another scope's cached rows", async () => {
    await writeCocktailSearchCache("mine", MINE);
    await writeCocktailSearchCache("org:org-1", ORG);

    expect(await readCachedCocktailSearch("mine")).toEqual(MINE);
    expect(await readCachedCocktailSearch("org:org-1")).toEqual(ORG);
  });

  it("replaces a scope's own id list on a subsequent write to the same cacheKey", async () => {
    await writeCocktailSearchCache("mine", MINE);
    const updated = [cocktail("3", "New Drink")];
    await writeCocktailSearchCache("mine", updated);

    expect(await readCachedCocktailSearch("mine")).toEqual(updated);
  });
});
