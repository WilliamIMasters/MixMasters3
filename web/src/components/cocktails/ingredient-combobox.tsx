"use client";

import { useState } from "react";

import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { useIngredientSearch } from "@/hooks/use-ingredient-search";
import type { IngredientRow } from "@/offline/db";

interface IngredientComboboxProps {
  /** Seeds the displayed search text on mount -- an already-selected line
   * (e.g. editing an existing cocktail) should show its ingredient's name
   * here, not a blank box, even though nothing was "picked" this session.
   * Mount-time only (a `useState` initializer, not a controlled prop): once
   * the user actively picks something, the underlying `Combobox` primitive
   * takes over displaying that item's label regardless of `initialValue` --
   * confirmed via `ingredient-combobox.test.tsx`, which is also why the
   * `setQuery("")` below turns out to have no visible effect after a real
   * selection (the primitive's own input-value handling wins), left as-is
   * rather than removed since it's harmless and not this fix's concern. */
  initialValue?: string;
  onItemSelect: (ingredient: { ingredientId: string; ingredientName: string; category: string }) => void;
  "aria-label"?: string;
  disabled?: boolean;
}

export function IngredientCombobox({ initialValue = "", onItemSelect, ...rest }: IngredientComboboxProps) {
  const [query, setQuery] = useState(initialValue);
  const { results, hasCatalogData } = useIngredientSearch(query);

  const items: ComboboxOption<IngredientRow>[] = results.map((row) => ({
    key: row.id,
    value: row,
    label: row.name,
  }));

  return (
    // data-ingredient-catalog-ready lets the Playwright speed scenario wait
    // for the catalog's one-time initial load before timing per-keystroke
    // autocomplete render, instead of timing the initial fetch itself.
    <div data-ingredient-catalog-ready={hasCatalogData}>
      <Combobox
        items={items}
        inputValue={query}
        onInputValueChange={setQuery}
        onItemSelect={(row) => {
          onItemSelect({ ingredientId: row.id, ingredientName: row.name, category: row.category });
          setQuery("");
        }}
        placeholder="Search ingredients..."
        emptyMessage="No matching ingredients"
        {...rest}
      />
    </div>
  );
}
