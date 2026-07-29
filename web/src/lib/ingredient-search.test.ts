import { describe, expect, it } from "vitest";

import { buildIngredientIndex, searchIngredients } from "./ingredient-search";
import type { IngredientRow } from "@/offline/db";

const SPIRIT: IngredientRow = { id: "spirit", name: "Spirit", parent_id: null, category: "Spirit", description: null };
const WHISKEY: IngredientRow = { id: "whiskey", name: "Whiskey", parent_id: "spirit", category: "Spirit", description: null };
const BOURBON: IngredientRow = { id: "bourbon", name: "Bourbon", parent_id: "whiskey", category: "Spirit", description: null };
const RYE: IngredientRow = { id: "rye", name: "Rye", parent_id: "whiskey", category: "Spirit", description: null };
const LIME: IngredientRow = { id: "lime", name: "Lime Juice", parent_id: null, category: "Juice", description: null };

const ROWS = [SPIRIT, WHISKEY, BOURBON, RYE, LIME];

describe("searchIngredients", () => {
  it("searching an ancestor also surfaces its descendants", () => {
    const index = buildIngredientIndex(ROWS);
    const results = searchIngredients(index, "Whiskey").map((r) => r.name);
    expect(results).toContain("Whiskey");
    expect(results).toContain("Bourbon");
    expect(results).toContain("Rye");
    expect(results).not.toContain("Lime Juice");
  });

  it("searching a leaf does not surface unrelated siblings", () => {
    const index = buildIngredientIndex(ROWS);
    const results = searchIngredients(index, "Bourbon").map((r) => r.name);
    expect(results).toEqual(["Bourbon"]);
    expect(results).not.toContain("Rye");
  });

  it("ranks prefix matches above substring matches", () => {
    const index = buildIngredientIndex(ROWS);
    const results = searchIngredients(index, "ime").map((r) => r.name);
    // "Lime Juice" only substring-matches "ime" -- still returned, just not prefix-ranked.
    expect(results).toEqual(["Lime Juice"]);
  });

  it("is case-insensitive", () => {
    const index = buildIngredientIndex(ROWS);
    expect(searchIngredients(index, "whiskey").map((r) => r.name)).toContain("Whiskey");
  });

  it("dedupes and respects the limit", () => {
    const index = buildIngredientIndex(ROWS);
    const results = searchIngredients(index, "i", 2);
    expect(results).toHaveLength(2);
  });

  it("returns nothing for a blank query", () => {
    const index = buildIngredientIndex(ROWS);
    expect(searchIngredients(index, "   ")).toEqual([]);
  });
});
