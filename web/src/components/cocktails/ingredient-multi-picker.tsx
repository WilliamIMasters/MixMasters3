"use client";

import { Button } from "@/components/ui/button";

import { IngredientCombobox } from "./ingredient-combobox";

export interface PickedIngredient {
  ingredientId: string;
  ingredientName: string;
}

interface IngredientMultiPickerProps {
  label: string;
  selected: PickedIngredient[];
  onAdd: (ingredient: PickedIngredient) => void;
  onRemove: (ingredientId: string) => void;
  disabled?: boolean;
}

export function IngredientMultiPicker({ label, selected, onAdd, onRemove, disabled }: IngredientMultiPickerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium">{label}</span>
      <IngredientCombobox
        aria-label={`Search ingredient for ${label}`}
        disabled={disabled}
        onItemSelect={(ingredient) => {
          if (selected.some((s) => s.ingredientId === ingredient.ingredientId)) return;
          onAdd(ingredient);
        }}
      />
      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {selected.map((ingredient) => (
            <li
              key={ingredient.ingredientId}
              className="flex items-center gap-1 rounded-full border border-input py-0.5 pr-1 pl-2.5 text-sm"
            >
              {ingredient.ingredientName}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove ${ingredient.ingredientName}`}
                onClick={() => onRemove(ingredient.ingredientId)}
                disabled={disabled}
              >
                ✕
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
