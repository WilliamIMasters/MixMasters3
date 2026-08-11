import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import EditCocktailPage from "./page";

type CocktailResponse = components["schemas"]["CocktailResponse"];

const { useCocktailMock, useCanEditCocktailMock, cocktailFormMock } = vi.hoisted(() => ({
  useCocktailMock: vi.fn(),
  useCanEditCocktailMock: vi.fn(),
  cocktailFormMock: vi.fn<(props: unknown) => null>(() => null),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "cocktail-1" }),
}));

vi.mock("@/hooks/use-cocktail", () => ({
  useCocktail: useCocktailMock,
}));

vi.mock("@/hooks/use-can-edit-cocktail", () => ({
  useCanEditCocktail: useCanEditCocktailMock,
}));

vi.mock("@/hooks/use-ingredient-catalog", () => ({
  useIngredientCatalog: () => ({
    ingredients: [{ id: "ing-1", name: "Bourbon", parent_id: null, category: "Spirit", description: null }],
  }),
}));

vi.mock("@/components/cocktails/cocktail-form", () => ({
  CocktailForm: (props: unknown) => cocktailFormMock(props),
}));

function cocktail(overrides: Partial<CocktailResponse> = {}): CocktailResponse {
  return {
    id: "cocktail-1",
    name: "Old Fashioned",
    description: null,
    method: "Stirred",
    glassware: "Rocks",
    ice: null,
    garnish: null,
    prep_notes: null,
    tags: ["classic"],
    owner_id: "user-1",
    org_id: null,
    collection_id: null,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    is_classic: false,
    ingredients: [{ ingredient_id: "ing-1", qty: "60", unit: "ml", order_index: 0, notes: null }],
    ...overrides,
  };
}

describe("EditCocktailPage", () => {
  it("shows a loading state", () => {
    useCocktailMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<EditCocktailPage />);

    expect(screen.getByRole("status", { name: "Loading cocktail" })).toBeVisible();
  });

  it("shows an error state", () => {
    useCocktailMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<EditCocktailPage />);

    expect(screen.getByText(/couldn.?t load this cocktail/i)).toBeVisible();
  });

  it("shows a permission-denied message with a link back, not the form, when the user can't edit", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<EditCocktailPage />);

    expect(screen.getByText("You don't have permission to edit this cocktail.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Back to spec" })).toHaveAttribute("href", "/cocktails/cocktail-1");
    expect(cocktailFormMock).not.toHaveBeenCalled();
  });

  it("renders the form pre-filled from the fetched cocktail when the user can edit", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(true);
    render(<EditCocktailPage />);

    expect(cocktailFormMock).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "edit",
        cocktailId: "cocktail-1",
        initialValues: expect.objectContaining({
          name: "Old Fashioned",
          ownerContext: { kind: "personal" },
          ingredients: [
            expect.objectContaining({ ingredientId: "ing-1", ingredientName: "Bourbon", qty: "60", unit: "ml" }),
          ],
        }),
      }),
    );
  });

  it("maps an org cocktail's ownership context correctly", () => {
    useCocktailMock.mockReturnValue({
      data: cocktail({ owner_id: null, org_id: "org-1" }),
      isLoading: false,
      isError: false,
    });
    useCanEditCocktailMock.mockReturnValue(true);
    render(<EditCocktailPage />);

    expect(cocktailFormMock).toHaveBeenCalledWith(
      expect.objectContaining({
        initialValues: expect.objectContaining({ ownerContext: { kind: "org", orgId: "org-1" } }),
      }),
    );
  });
});
