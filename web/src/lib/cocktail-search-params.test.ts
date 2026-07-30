import { describe, expect, it } from "vitest";

import {
  parseCocktailSearchParams,
  serializeCocktailSearchParams,
  type CocktailSearchFilters,
} from "./cocktail-search-params";

describe("parseCocktailSearchParams", () => {
  it("defaults to scope=mine, page=1, and empty filters/lists on empty params", () => {
    expect(parseCocktailSearchParams(new URLSearchParams())).toEqual({
      scope: "mine",
      page: 1,
      must: [],
      can: [],
    });
  });

  it("falls back to scope=mine for an unrecognized scope value", () => {
    expect(parseCocktailSearchParams(new URLSearchParams("scope=bogus")).scope).toBe("mine");
  });

  it("falls back to page=1 for a non-positive or non-integer page value", () => {
    expect(parseCocktailSearchParams(new URLSearchParams("page=0")).page).toBe(1);
    expect(parseCocktailSearchParams(new URLSearchParams("page=-3")).page).toBe(1);
    expect(parseCocktailSearchParams(new URLSearchParams("page=abc")).page).toBe(1);
    expect(parseCocktailSearchParams(new URLSearchParams("page=2.5")).page).toBe(1);
  });

  it("splits must/can comma-lists", () => {
    const filters = parseCocktailSearchParams(new URLSearchParams("must=a,b&can=c"));
    expect(filters.must).toEqual(["a", "b"]);
    expect(filters.can).toEqual(["c"]);
  });
});

describe("round-trip", () => {
  it("parse(serialize(filters)) reproduces the original filters", () => {
    const filters: CocktailSearchFilters = {
      scope: "org",
      name: "Old Fashioned",
      glassware: "Rocks",
      method: "Stirred",
      tag: "classic",
      ingredient: "ing-1",
      must: ["m1", "m2"],
      can: ["c1"],
      page: 3,
    };

    const roundTripped = parseCocktailSearchParams(serializeCocktailSearchParams(filters));
    expect(roundTripped).toEqual(filters);
  });

  it("does not emit must/can params when the lists are empty", () => {
    const filters: CocktailSearchFilters = {
      scope: "all",
      must: [],
      can: [],
      page: 1,
    };

    const params = serializeCocktailSearchParams(filters);
    expect(params.has("must")).toBe(false);
    expect(params.has("can")).toBe(false);
  });

  it("omits scope and page params when they're at their defaults", () => {
    const params = serializeCocktailSearchParams({ scope: "mine", must: [], can: [], page: 1 });
    expect(params.toString()).toBe("");
  });
});
