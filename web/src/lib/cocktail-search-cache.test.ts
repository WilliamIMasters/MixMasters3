import { describe, expect, it } from "vitest";

import { isDefaultBrowse, scopeCacheKey } from "./cocktail-search-cache";
import type { CocktailSearchFilters } from "./cocktail-search-params";

const BASE: CocktailSearchFilters = { scope: "mine", must: [], can: [], page: 1 };

describe("isDefaultBrowse", () => {
  it("is true for a bare scope+page1 filter set", () => {
    expect(isDefaultBrowse(BASE)).toBe(true);
  });

  it.each([
    { name: "Old Fashioned" },
    { glassware: "Rocks" },
    { method: "Stirred" },
    { tag: "classic" },
    { ingredient: "ing-1" },
    { must: ["ing-1"] },
    { can: ["ing-1"] },
    { page: 2 },
  ])("is false when %j is set", (partial) => {
    expect(isDefaultBrowse({ ...BASE, ...partial })).toBe(false);
  });
});

describe("scopeCacheKey", () => {
  it("returns 'mine' for scope=mine", () => {
    expect(scopeCacheKey({ scope: "mine" }, null)).toBe("mine");
  });

  it("returns 'all' for scope=all", () => {
    expect(scopeCacheKey({ scope: "all" }, "org-1")).toBe("all");
  });

  it("returns an org-qualified key for scope=org with a selected org", () => {
    expect(scopeCacheKey({ scope: "org" }, "org-1")).toBe("org:org-1");
  });

  it("returns null for scope=org with no org selected", () => {
    expect(scopeCacheKey({ scope: "org" }, null)).toBeNull();
  });
});
