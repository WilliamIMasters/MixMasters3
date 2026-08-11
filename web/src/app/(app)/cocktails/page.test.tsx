import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import CocktailsPage from "./page";

type CocktailResult = components["schemas"]["CocktailResponse"];

const { searchMock, replaceMock } = vi.hoisted(() => ({
  searchMock: vi.fn(),
  replaceMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: replaceMock }),
  usePathname: () => "/cocktails",
}));

vi.mock("@/hooks/use-cocktail-search", () => ({
  useCocktailSearch: searchMock,
}));

vi.mock("@/hooks/use-ingredient-catalog", () => ({
  useIngredientCatalog: () => ({ ingredients: [], isReady: true }),
}));

vi.mock("@/hooks/use-ingredient-search", () => ({
  useIngredientSearch: () => ({ results: [], hasCatalogData: true }),
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { currentOrgId: string | null }) => unknown) =>
    selector({ currentOrgId: "org-1" }),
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

describe("CocktailsPage", () => {
  it("renders the MixMasters badge only on is_classic items, with Prev disabled and Next enabled on a full page", () => {
    searchMock.mockReturnValue({
      items: [
        cocktail({ id: "1", name: "Old Fashioned", is_classic: true }),
        cocktail({ id: "2", name: "My Own Drink", is_classic: false }),
        ...Array.from({ length: 18 }, (_, i) => cocktail({ id: `filler-${i}`, name: `Filler ${i}` })),
      ],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });

    render(<CocktailsPage />);

    const oldFashionedCard = screen.getByText("Old Fashioned").closest("div[data-slot='card']");
    expect(oldFashionedCard).not.toBeNull();
    expect(oldFashionedCard!.querySelector("[data-slot='badge']")).toHaveTextContent("MixMasters");

    const myOwnCard = screen.getByText("My Own Drink").closest("div[data-slot='card']");
    expect(myOwnCard!.querySelector("[data-slot='badge']")).toBeNull();

    expect(screen.getByRole("button", { name: "Prev" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  it("disables Next on a partial (< page size) page", () => {
    searchMock.mockReturnValue({
      items: [cocktail({ id: "1", name: "Only Drink" })],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });

    render(<CocktailsPage />);

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("disables filters and Next, and shows an offline note, while serving from cache", async () => {
    searchMock.mockReturnValue({
      items: [cocktail({ id: "1", name: "Cached Drink" })],
      isLoading: false,
      isError: false,
      isServingFromCache: true,
      isReady: true,
    });

    const user = userEvent.setup();
    render(<CocktailsPage />);

    expect(screen.getByText(/showing the last cached results/i)).toBeVisible();
    expect(screen.getByLabelText("Search cocktails")).toBeDisabled();
    // Checked before opening Filters -- the sheet is modal, so once open it
    // marks the rest of the page (including this button) inert, which is
    // correct overlay behavior but would make this query fail to find it.
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Filters" }));
    expect(screen.getByLabelText("Tag")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Shaken" })).toBeDisabled();
  });

  it("keeps every filter control hidden until the Filters toggle is opened", async () => {
    searchMock.mockReturnValue({
      items: [cocktail({ id: "1", name: "Only Drink" })],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });

    const user = userEvent.setup();
    render(<CocktailsPage />);

    const toggle = screen.getByRole("button", { name: "Filters" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByLabelText("Tag")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Shaken" })).not.toBeInTheDocument();

    await user.click(toggle);

    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Tag")).toBeVisible();
    expect(screen.getByRole("button", { name: "Shaken" })).toBeVisible();
  });

  it("always shows the Mine/Org/All scope control, without opening Filters", () => {
    searchMock.mockReturnValue({
      items: [cocktail({ id: "1", name: "Only Drink" })],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });

    render(<CocktailsPage />);

    // Not behind the Filters toggle -- visible without opening it.
    expect(screen.getByRole("button", { name: "Mine" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Mine" })).toHaveAttribute("aria-pressed", "true");
    // currentOrgId is set in this file's auth-store mock, so Org is enabled.
    expect(screen.getByRole("button", { name: "Org" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "All" })).toBeVisible();
  });

  it("shows nothing result-wise while loading and not yet ready", () => {
    searchMock.mockReturnValue({
      items: [],
      isLoading: true,
      isError: false,
      isServingFromCache: false,
      isReady: false,
    });

    render(<CocktailsPage />);

    expect(screen.getByRole("status", { name: "Loading cocktails" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "Next" })).not.toBeInTheDocument();
  });
});
