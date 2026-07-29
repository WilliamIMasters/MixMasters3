import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";

import { appDB } from "./db";
import { readCachedIngredients, writeIngredientCache } from "./ingredient-cache";

const ROWS = [
  { id: "1", name: "Whiskey", parent_id: null, category: "Spirit", description: null },
  { id: "2", name: "Bourbon", parent_id: "1", category: "Spirit", description: null },
];

describe("ingredient-cache", () => {
  beforeEach(async () => {
    await appDB.ingredients.clear();
  });

  it("round-trips written rows", async () => {
    await writeIngredientCache(ROWS);
    const cached = await readCachedIngredients();
    expect(cached).toEqual(ROWS);
  });

  it("fully replaces prior contents rather than merging", async () => {
    await writeIngredientCache(ROWS);
    await writeIngredientCache([ROWS[0]]);
    const cached = await readCachedIngredients();
    expect(cached).toEqual([ROWS[0]]);
  });

  it("returns an empty array when nothing has been cached yet", async () => {
    const cached = await readCachedIngredients();
    expect(cached).toEqual([]);
  });
});
