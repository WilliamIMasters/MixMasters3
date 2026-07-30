import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { IngredientMultiPicker, type PickedIngredient } from "./ingredient-multi-picker";

const LIME: PickedIngredient = { ingredientId: "1", ingredientName: "Lime" };

// Stubs out the real base-ui combobox popover (its open/select interactions
// aren't reliable in jsdom -- ingredient-line-editor.test.tsx makes the same
// call, leaving that mechanics coverage to the Playwright specs) so this
// file can focus on the picker's own wiring: dedup guard, add, remove.
vi.mock("./ingredient-combobox", () => ({
  IngredientCombobox: ({
    onItemSelect,
    "aria-label": ariaLabel,
  }: {
    onItemSelect: (ingredient: PickedIngredient) => void;
    "aria-label"?: string;
  }) => (
    <button type="button" aria-label={ariaLabel} onClick={() => onItemSelect(LIME)}>
      {ariaLabel}
    </button>
  ),
}));

function Harness({ initial }: { initial: PickedIngredient[] }) {
  const [selected, setSelected] = useState<PickedIngredient[]>(initial);
  return (
    <IngredientMultiPicker
      label="Must include"
      selected={selected}
      onAdd={(ingredient) => setSelected((prev) => [...prev, ingredient])}
      onRemove={(id) => setSelected((prev) => prev.filter((s) => s.ingredientId !== id))}
    />
  );
}

describe("IngredientMultiPicker", () => {
  it("reaches the combobox then each 'Remove X' chip button via Tab alone", async () => {
    const user = userEvent.setup();
    render(
      <Harness
        initial={[
          { ingredientId: "1", ingredientName: "Lime" },
          { ingredientId: "2", ingredientName: "Mint" },
        ]}
      />,
    );

    const expectedOrder = ["Search ingredient for Must include", "Remove Lime", "Remove Mint"];
    for (const name of expectedOrder) {
      await user.tab();
      expect(document.activeElement).toHaveAccessibleName(name);
    }
  });

  it("removes a chip via keyboard (Enter on the remove button), not just click", async () => {
    render(<Harness initial={[LIME]} />);

    const removeButton = screen.getByRole("button", { name: "Remove Lime" });
    removeButton.focus();
    await userEvent.keyboard("{Enter}");

    expect(screen.queryByRole("button", { name: "Remove Lime" })).not.toBeInTheDocument();
  });

  it("adds a picked ingredient as a chip", async () => {
    const user = userEvent.setup();
    render(<Harness initial={[]} />);

    await user.click(screen.getByRole("button", { name: "Search ingredient for Must include" }));

    expect(await screen.findByRole("button", { name: "Remove Lime" })).toBeInTheDocument();
  });

  it("is a no-op when the picked ingredient is already selected", async () => {
    const onAdd = vi.fn();
    const user = userEvent.setup();
    render(
      <IngredientMultiPicker label="Must include" selected={[LIME]} onAdd={onAdd} onRemove={vi.fn()} />,
    );

    await user.click(screen.getByRole("button", { name: "Search ingredient for Must include" }));

    expect(onAdd).not.toHaveBeenCalled();
  });
});
