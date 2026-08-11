import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import CocktailDetailPage from "./page";

type CocktailResult = components["schemas"]["CocktailResponse"];

const { useCocktailMock, useCanEditCocktailMock, useDeleteCocktailMock, backMock, pushMock, mutateMock } =
  vi.hoisted(() => ({
    useCocktailMock: vi.fn(),
    useCanEditCocktailMock: vi.fn(),
    useDeleteCocktailMock: vi.fn(),
    backMock: vi.fn(),
    pushMock: vi.fn(),
    mutateMock: vi.fn(),
  }));

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: "11111111-1111-4111-8111-111111111111" }),
  useRouter: () => ({ back: backMock, push: pushMock }),
}));

vi.mock("@/hooks/use-cocktail", () => ({
  useCocktail: useCocktailMock,
}));

vi.mock("@/hooks/use-can-edit-cocktail", () => ({
  useCanEditCocktail: useCanEditCocktailMock,
}));

vi.mock("@/hooks/use-delete-cocktail", () => ({
  useDeleteCocktail: useDeleteCocktailMock,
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
  beforeEach(() => {
    mutateMock.mockReset();
    pushMock.mockReset();
    useDeleteCocktailMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: false,
      error: undefined,
    });
  });

  it("shows a loading state", () => {
    useCocktailMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<CocktailDetailPage />);

    expect(screen.getByRole("status", { name: "Loading cocktail" })).toBeVisible();
  });

  it("shows an error state", () => {
    useCocktailMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<CocktailDetailPage />);

    expect(screen.getByText(/couldn.?t load this cocktail/i)).toBeVisible();
  });

  it("renders the full spec, with ingredient names resolved and the MixMasters badge shown", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<CocktailDetailPage />);

    expect(screen.getByRole("heading", { name: "Old Fashioned" })).toBeVisible();
    expect(screen.getByText("MixMasters")).toBeVisible();
    expect(screen.getByText("Stirred")).toBeVisible();
    expect(screen.getByText("Bourbon")).toBeVisible();
    expect(screen.getByText("Angostura Bitters")).toBeVisible();
    expect(screen.getByText("Orange twist")).toBeVisible();
  });

  it("does not show the MixMasters badge for a non-classic cocktail", () => {
    useCocktailMock.mockReturnValue({ data: cocktail({ is_classic: false }), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<CocktailDetailPage />);

    expect(screen.queryByText("MixMasters")).not.toBeInTheDocument();
  });

  it("navigates back to the previous page when Back is pressed", async () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    const user = userEvent.setup();
    render(<CocktailDetailPage />);

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(backMock).toHaveBeenCalledTimes(1);
  });

  it("shows an Edit link to /cocktails/{id}/edit only when the user has permission", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(true);
    render(<CocktailDetailPage />);

    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute(
      "href",
      "/cocktails/11111111-1111-4111-8111-111111111111/edit",
    );
  });

  it("hides the Edit link when the user lacks permission", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<CocktailDetailPage />);

    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("shows a Delete button only when the user has permission", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(true);
    render(<CocktailDetailPage />);

    expect(screen.getByRole("button", { name: "Delete" })).toBeVisible();
  });

  it("hides the Delete button when the user lacks permission", () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(false);
    render(<CocktailDetailPage />);

    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("asks for confirmation before deleting, and does not call delete when Cancel is pressed", async () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(true);
    const user = userEvent.setup();
    render(<CocktailDetailPage />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByRole("heading", { name: "Delete Old Fashioned?" })).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("heading", { name: "Delete Old Fashioned?" })).not.toBeInTheDocument();
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it("deletes and navigates to /cocktails when the confirmation is accepted", async () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(true);
    mutateMock.mockImplementation((_id, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<CocktailDetailPage />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Delete spec" }));

    expect(mutateMock).toHaveBeenCalledWith("11111111-1111-4111-8111-111111111111", {
      onSuccess: expect.any(Function),
    });
    expect(pushMock).toHaveBeenCalledWith("/cocktails");
  });

  it("shows the error message in the dialog when delete fails", async () => {
    useCocktailMock.mockReturnValue({ data: cocktail(), isLoading: false, isError: false });
    useCanEditCocktailMock.mockReturnValue(true);
    useDeleteCocktailMock.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: true,
      error: new Error("not allowed"),
    });
    const user = userEvent.setup();
    render(<CocktailDetailPage />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(screen.getByText("Couldn't delete — not allowed")).toBeVisible();
  });
});
