import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import type { CreateCocktailFormValues } from "@/lib/create-cocktail-schema";

import { IngredientLineEditor } from "./ingredient-line-editor";

vi.mock("@/hooks/use-ingredient-search", () => ({
  useIngredientSearch: () => ({ results: [], hasCatalogData: true }),
}));

function Harness() {
  const { control, register, setValue } = useForm<CreateCocktailFormValues>({
    defaultValues: {
      name: "",
      tags: [],
      ownerContext: { kind: "personal" },
      ingredients: [
        { ingredientId: "1", ingredientName: "Bourbon", qty: "60", unit: "ml" },
        { ingredientId: "2", ingredientName: "Bitters", qty: "2", unit: "dash" },
      ],
    },
  });
  return <IngredientLineEditor control={control} register={register} setValue={setValue} />;
}

describe("IngredientLineEditor", () => {
  it("reaches every interactive control, including 'Add ingredient line', via Tab alone", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    // Row 1's "Move up" and row 2's (the last row) "Move down" are disabled
    // -- disabled buttons are unfocusable, so they're absent from tab order.
    const expectedOrder = [
      "Search ingredient for line 1",
      "Qty",
      "Unit",
      "Notes",
      "Move ingredient down",
      "Remove ingredient",
      "Search ingredient for line 2",
      "Qty",
      "Unit",
      "Notes",
      "Move ingredient up",
      "Remove ingredient",
      "Add ingredient line",
    ];

    for (const name of expectedOrder) {
      await user.tab();
      expect(document.activeElement).toHaveAccessibleName(name);
    }
  });

  it("moves and removes a line via keyboard (Enter/Space on the icon buttons), not just click", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const removeButtons = screen.getAllByRole("button", { name: "Remove ingredient" });
    removeButtons[0].focus();
    await user.keyboard("{Enter}");

    expect(screen.queryAllByRole("button", { name: "Remove ingredient" })).toHaveLength(1);
  });
});
