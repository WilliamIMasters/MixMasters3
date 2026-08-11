import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { CocktailOfTheWeek } from "./cocktail-of-the-week";

type CocktailResult = components["schemas"]["CocktailResponse"];

const { searchMock } = vi.hoisted(() => ({ searchMock: vi.fn() }));

vi.mock("@/hooks/use-cocktail-search", () => ({
  useCocktailSearch: searchMock,
}));

function cocktail(overrides: Partial<CocktailResult>): CocktailResult {
  return {
    id: crypto.randomUUID(),
    name: "Drink",
    tags: [],
    ingredients: [],
    is_classic: false,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides,
  };
}

describe("CocktailOfTheWeek", () => {
  it("shows a loading state while the search isn't ready", () => {
    searchMock.mockReturnValue({ items: [], isLoading: true, isError: false, isReady: false, isServingFromCache: false });
    render(<CocktailOfTheWeek />);

    expect(screen.getByText("Loading...")).toBeVisible();
  });

  it("shows an error state when the search fails with no cache to fall back on", () => {
    searchMock.mockReturnValue({ items: [], isLoading: false, isError: true, isReady: false, isServingFromCache: false });
    render(<CocktailOfTheWeek />);

    expect(screen.getByText("Couldn't load this week's pick.")).toBeVisible();
  });

  it("shows an empty state when there are no cocktails at all", () => {
    searchMock.mockReturnValue({ items: [], isLoading: false, isError: false, isReady: true, isServingFromCache: false });
    render(<CocktailOfTheWeek />);

    expect(screen.getByText("No specs yet — create your first one.")).toBeVisible();
  });

  it("picks a cocktail and links to its detail page, showing the MixMasters badge when applicable", () => {
    searchMock.mockReturnValue({
      items: [cocktail({ id: "solo-id", name: "Solo Drink", is_classic: true, method: "Stirred" })],
      isLoading: false,
      isError: false,
      isReady: true,
      isServingFromCache: false,
    });
    render(<CocktailOfTheWeek />);

    expect(screen.getByText("Solo Drink")).toBeVisible();
    expect(screen.getByText("MixMasters")).toBeVisible();
    expect(screen.getByText("Stirred")).toBeVisible();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/cocktails/solo-id");
  });

  it("shows a stale-data notice when serving the pick from the offline cache", () => {
    searchMock.mockReturnValue({
      items: [cocktail({ id: "solo-id", name: "Solo Drink" })],
      isLoading: false,
      isError: true,
      isReady: true,
      isServingFromCache: true,
    });
    render(<CocktailOfTheWeek />);

    expect(screen.getByText("You're offline — showing the last cached pick.")).toBeVisible();
    expect(screen.getByText("Solo Drink")).toBeVisible();
  });
});
