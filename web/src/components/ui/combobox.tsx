"use client";

import * as React from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";

import { cn } from "@/lib/utils";

export interface ComboboxOption<T> {
  key: string;
  value: T;
  label: string;
}

interface ComboboxProps<T> {
  items: ComboboxOption<T>[];
  inputValue: string;
  onInputValueChange: (value: string) => void;
  onItemSelect: (value: T) => void;
  placeholder?: string;
  "aria-label"?: string;
  emptyMessage?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * A generic, fully keyboard-operable combobox: type to filter (filtering is
 * always driven externally via `items`, base-ui does no internal filtering
 * here -- see `filter={null}` below), arrow through suggestions, Enter to
 * select. Styled to match `select.tsx`'s conventions.
 */
export function Combobox<T>({
  items,
  inputValue,
  onInputValueChange,
  onItemSelect,
  placeholder,
  emptyMessage = "No matches",
  className,
  ...rest
}: ComboboxProps<T>) {
  return (
    <ComboboxPrimitive.Root<ComboboxOption<T>>
      items={items}
      filter={null}
      inputValue={inputValue}
      onInputValueChange={(value) => onInputValueChange(value)}
      onValueChange={(option) => {
        if (option) onItemSelect(option.value);
      }}
    >
      <ComboboxPrimitive.Input
        data-slot="combobox-input"
        placeholder={placeholder}
        className={cn(
          "flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30",
          className,
        )}
        {...rest}
      />
      <ComboboxPrimitive.Portal>
        <ComboboxPrimitive.Positioner sideOffset={4} className="isolate z-50">
          <ComboboxPrimitive.Popup
            data-slot="combobox-popup"
            className="max-h-(--available-height) w-(--anchor-width) min-w-48 overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10"
          >
            <ComboboxPrimitive.Empty className="px-2.5 py-2 text-sm text-muted-foreground">
              {emptyMessage}
            </ComboboxPrimitive.Empty>
            <ComboboxPrimitive.List>
              {(item: ComboboxOption<T>) => (
                <ComboboxPrimitive.Item
                  key={item.key}
                  value={item}
                  className="flex w-full cursor-default items-center rounded-md px-2.5 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                >
                  {item.label}
                </ComboboxPrimitive.Item>
              )}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    </ComboboxPrimitive.Root>
  );
}
