import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import HomePage from "./page";

vi.mock("@/hooks/use-cocktail-search", () => ({
  useCocktailSearch: () => ({ items: [], isReady: true }),
}));

describe("HomePage", () => {
  it("renders the welcome message and the Cocktail of the Week section", () => {
    render(<HomePage />);

    expect(screen.getByText("Welcome")).toBeVisible();
    expect(screen.getByText("No specs yet — create your first one.")).toBeVisible();
  });
});
