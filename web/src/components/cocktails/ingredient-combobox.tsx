"use client";

import { useState } from "react";

import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { useIngredientSearch } from "@/hooks/use-ingredient-search";
import type { IngredientRow } from "@/offline/db";

interface IngredientComboboxProps {
  onItemSelect: (ingredient: { ingredientId: string; ingredientName: string; category: string }) => void;
  "aria-label"?: string;
  disabled?: boolean;
}

export function IngredientCombobox({ onItemSelect, ...rest }: IngredientComboboxProps) {
  const [query, setQuery] = useState("");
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
