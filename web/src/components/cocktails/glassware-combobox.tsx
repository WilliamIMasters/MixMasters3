"use client";

import { Combobox, type ComboboxOption } from "@/components/ui/combobox";
import { GLASSWARE_OPTIONS } from "@/lib/cocktail-options";

interface GlasswareComboboxProps {
  value: string;
  onChange: (value: string) => void;
  "aria-label"?: string;
  disabled?: boolean;
}

// Unlike IngredientCombobox (which only commits a value when an item is
// selected from the list), this is fully controlled from the parent --
// typed text is itself the live value, with the option list as suggestions
// only. Glassware is a free-text field on the backend (no enum), so
// arbitrary typed text is always a valid save.
export function GlasswareCombobox({ value, onChange, ...rest }: GlasswareComboboxProps) {
  const query = value.trim().toLowerCase();
  const items: ComboboxOption<string>[] = GLASSWARE_OPTIONS.filter((g) => g.toLowerCase().includes(query)).map(
    (g) => ({ key: g, value: g, label: g }),
  );

  return (
    <Combobox
      items={items}
      inputValue={value}
      onInputValueChange={onChange}
      onItemSelect={onChange}
      placeholder="e.g. Coupe"
      emptyMessage="No matching glassware — your text will be used as-is"
      {...rest}
    />
  );
}
