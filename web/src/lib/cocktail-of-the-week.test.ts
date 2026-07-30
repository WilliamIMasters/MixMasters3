import { describe, expect, it } from "vitest";

import { pickCocktailOfTheWeek } from "./cocktail-of-the-week";
import type { components } from "@/generated";

type CocktailSummary = components["schemas"]["CocktailResponse"];

function makeCocktail(id: string): CocktailSummary {
  return { id, name: id, is_classic: false, ingredients: [] } as unknown as CocktailSummary;
}

describe("pickCocktailOfTheWeek", () => {
  it("returns null for an empty list", () => {
    expect(pickCocktailOfTheWeek([], new Date("2026-07-30T00:00:00Z"))).toBeNull();
  });

  it("returns the only item when there's just one", () => {
    const only = makeCocktail("only");
    expect(pickCocktailOfTheWeek([only], new Date("2026-07-30T00:00:00Z"))).toBe(only);
  });

  it("is deterministic for the same date and list", () => {
    const items = [makeCocktail("a"), makeCocktail("b"), makeCocktail("c")];
    const date = new Date("2026-07-30T00:00:00Z");
    expect(pickCocktailOfTheWeek(items, date)).toBe(pickCocktailOfTheWeek(items, date));
  });

  it("picks the same cocktail for two dates in the same ISO week", () => {
    const items = [makeCocktail("a"), makeCocktail("b"), makeCocktail("c"), makeCocktail("d"), makeCocktail("e")];
    // Monday and Sunday of ISO week 31, 2026.
    const monday = new Date("2026-07-27T00:00:00Z");
    const sunday = new Date("2026-08-02T00:00:00Z");
    expect(pickCocktailOfTheWeek(items, monday)).toBe(pickCocktailOfTheWeek(items, sunday));
  });

  it("picks a different cocktail for a different ISO week (given enough items)", () => {
    const items = [makeCocktail("a"), makeCocktail("b"), makeCocktail("c"), makeCocktail("d"), makeCocktail("e")];
    const weekA = new Date("2026-07-27T00:00:00Z");
    const weekB = new Date("2026-08-03T00:00:00Z");
    expect(pickCocktailOfTheWeek(items, weekA)).not.toBe(pickCocktailOfTheWeek(items, weekB));
  });

  it("crosses the year boundary correctly (ISO week 53 of 2026, not week 1 of 2027)", () => {
    const items = [makeCocktail("a"), makeCocktail("b"), makeCocktail("c"), makeCocktail("d"), makeCocktail("e")];
    // Jan 1 2027 is a Friday -- ISO-8601 puts it in week 53 of 2026, the
    // same week as Dec 31 2026. Jan 4 2027 (Monday) starts week 1 of 2027.
    const dec31 = new Date("2026-12-31T00:00:00Z");
    const jan1 = new Date("2027-01-01T00:00:00Z");
    const jan4 = new Date("2027-01-04T00:00:00Z");
    expect(pickCocktailOfTheWeek(items, dec31)).toBe(pickCocktailOfTheWeek(items, jan1));
    expect(pickCocktailOfTheWeek(items, jan1)).not.toBe(pickCocktailOfTheWeek(items, jan4));
  });

  it("is timezone-stable: local-midnight dates on the same UTC calendar day agree", () => {
    const items = [makeCocktail("a"), makeCocktail("b"), makeCocktail("c")];
    const utcNoon = new Date("2026-07-30T12:00:00Z");
    const utcJustAfterMidnight = new Date("2026-07-30T00:30:00Z");
    expect(pickCocktailOfTheWeek(items, utcNoon)).toBe(pickCocktailOfTheWeek(items, utcJustAfterMidnight));
  });
});
