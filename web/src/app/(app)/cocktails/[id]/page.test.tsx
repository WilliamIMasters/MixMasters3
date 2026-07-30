import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import CocktailDetailPage from "./page";

type CocktailResult = components["schemas"]["CocktailResponse"];

const { useCocktailMock } = vi.hoisted(() => ({ useCocktailMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "11111111-1111-4111-8111-111111111111" }),
}));

vi.mock("@/hooks/use-cocktail", () => ({
  useCocktail: useCocktailMock,
}));

vi.mock("@/hooks/use-ingredient-catalog", () => ({
  useIngredientCatalog: () => ({
    ingredients: [
      { id: "ing-1", name: "Bourbon", parent_id: null, category: "Spirit", description: null },
      { id: "ing-2", name: "Angostura Bitters", parent_id: null, category: "Bitters", description: null },
    ],
  }),
}));

function cocktail(overrides: Partial<CocktailResult> = {}): CocktailResult {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Old Fashioned",
    tags: ["classic", "whiskey"],
    is_classic: true,
    method: "Stirred",
    glassware: "Rocks",
    ice: "Cubed",
    garnish: "Orange twist",
    ingredients: [
      { ingredient_id: "ing-1", qty: "60", unit: "ml", order_index: 0, notes: null },
      { ingredient_id: "ing-2", qty: "2", unit: "dash", order_index: 1, notes: null },
    ],
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("CocktailDetailPage", () => {
  it("shows a loading state", () => {
    useCocktailMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    render(<CocktailDetailPage />);

    expect(screen.getByText("Loading...")).toBeVisible();
  });

  it("shows an error state", () => {
    useCocktailMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<CocktailDetailPage />);

    expect(screen.getByText(/couldn.?t load this cocktail/i)).toBeVisible();
  });

  it("renders the full spec, with ingredient names resolved and the Classic badge shown", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    render(<CocktailDetailPage />);

    expect(screen.getByRole("heading", { name: "Old Fashioned" })).toBeVisible();
    expect(screen.getByText("Classic")).toBeVisible();
    expect(screen.getByText("Stirred")).toBeVisible();
    expect(screen.getByText("Bourbon")).toBeVisible();
    expect(screen.getByText("Angostura Bitters")).toBeVisible();
    expect(screen.getByText("Orange twist")).toBeVisible();
  });

  it("does not show the Classic badge for a non-classic cocktail", () => {
    useCocktailMock.mockReturnValue({ data: cocktail({ is_classic: false }), isLoading: false, isError: false });
    render(<CocktailDetailPage />);

    expect(screen.queryByText("Classic")).not.toBeInTheDocument();
  });
});
