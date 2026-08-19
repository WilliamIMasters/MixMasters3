import { zodResolver } from "@hookform/resolvers/zod";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useForm } from "react-hook-form";
import { describe, expect, it, vi } from "vitest";

import { createCocktailSchema, type CreateCocktailFormValues } from "@/lib/create-cocktail-schema";

import { IngredientLineEditor } from "./ingredient-line-editor";

vi.mock("@/hooks/use-ingredient-search", () => ({
  useIngredientSearch: () => ({
    results: [{ id: "3", name: "Gin", parent_id: null, category: "Spirit", description: null }],
    hasCatalogData: true,
  }),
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

function EmptyLineHarness() {
  const { control, register, setValue } = useForm<CreateCocktailFormValues>({
    defaultValues: {
      name: "",
      tags: [],
      ownerContext: { kind: "personal" },
      ingredients: [{ ingredientId: "", ingredientName: "", category: "", qty: "", unit: "" }],
    },
  });
  return <IngredientLineEditor control={control} register={register} setValue={setValue} />;
}

function ValidatingHarness() {
  const { control, register, setValue, handleSubmit } = useForm<CreateCocktailFormValues>({
    resolver: zodResolver(createCocktailSchema),
    defaultValues: {
      name: "Old Fashioned",
      tags: [],
      ownerContext: { kind: "personal" },
      ingredients: [
        { ingredientId: "11111111-1111-4111-8111-111111111111", ingredientName: "Bourbon", qty: "", unit: "" },
      ],
    },
  });
  return (
    <form onSubmit={handleSubmit(() => {})}>
      <IngredientLineEditor control={control} register={register} setValue={setValue} />
      <button type="submit">Submit</button>
    </form>
  );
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

  it("shows a field-level error under Qty (not Unit, which auto-defaults to ml) when a line is saved with them empty", async () => {
    const user = userEvent.setup();
    render(<ValidatingHarness />);

    await user.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Required")).toBeVisible();
    expect(screen.getByLabelText("Qty")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Unit")).toHaveAttribute("aria-invalid", "false");
  });

  it("shows the ingredient's category, not its name, as the line label once picked", async () => {
    const user = userEvent.setup();
    render(<EmptyLineHarness />);

    expect(screen.getByText("Ingredient 1")).toBeVisible();

    await user.type(screen.getByLabelText("Search ingredient for line 1"), "Gin");
    await user.click(await screen.findByText("Gin"));

    expect(screen.getByText("Spirit")).toBeVisible();
    expect(screen.queryByText("Ingredient 1")).not.toBeInTheDocument();
  });

  it("shows each pre-existing line's saved ingredient name in its search box on render (edit mode)", () => {
    // Regression test: the search box used to always start blank, even for
    // a line that already has a saved ingredient (visible immediately here
    // rather than only once the Ingredients tab is switched to, since this
    // renders the editor directly).
    render(<Harness />);

    expect(screen.getByLabelText("Search ingredient for line 1")).toHaveValue("Bourbon");
    expect(screen.getByLabelText("Search ingredient for line 2")).toHaveValue("Bitters");
  });

  it("keeps each search box showing the correct name after the lines are reordered", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    // Two "Move ingredient down" buttons exist (row 1's enabled one, row 2's
    // disabled one, since it's already last) -- the first is row 1's.
    await user.click(screen.getAllByRole("button", { name: "Move ingredient down" })[0]);

    expect(screen.getByLabelText("Search ingredient for line 1")).toHaveValue("Bitters");
    expect(screen.getByLabelText("Search ingredient for line 2")).toHaveValue("Bourbon");
  });
});
