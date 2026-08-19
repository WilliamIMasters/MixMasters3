import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { IngredientCombobox } from "./ingredient-combobox";

vi.mock("@/hooks/use-ingredient-search", () => ({
  useIngredientSearch: () => ({
    results: [{ id: "3", name: "Gin", parent_id: null, category: "Spirit", description: null }],
    hasCatalogData: true,
  }),
}));

describe("IngredientCombobox", () => {
  it("starts blank when no initialValue is given (create flow)", () => {
    render(<IngredientCombobox aria-label="Search ingredient" onItemSelect={() => {}} />);

    expect(screen.getByLabelText("Search ingredient")).toHaveValue("");
  });

  it("seeds the displayed text from initialValue on mount (edit flow, a line with an existing selection)", () => {
    render(<IngredientCombobox aria-label="Search ingredient" initialValue="Bourbon" onItemSelect={() => {}} />);

    expect(screen.getByLabelText("Search ingredient")).toHaveValue("Bourbon");
  });

  it("shows the newly picked item's name after actively selecting from the dropdown, overriding initialValue", async () => {
    const user = userEvent.setup();
    const onItemSelect = vi.fn();
    render(<IngredientCombobox aria-label="Search ingredient" initialValue="Bourbon" onItemSelect={onItemSelect} />);

    await user.clear(screen.getByLabelText("Search ingredient"));
    await user.type(screen.getByLabelText("Search ingredient"), "Gin");
    await user.click(await screen.findByText("Gin"));

    expect(onItemSelect).toHaveBeenCalledWith({ ingredientId: "3", ingredientName: "Gin", category: "Spirit" });
    expect(screen.getByLabelText("Search ingredient")).toHaveValue("Gin");
  });
});
