"use client";

import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
  icon?: LucideIcon;
  disabled?: boolean;
  disabledReason?: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  "aria-label": string;
}

/**
 * A compact, single-track alternative to ChipSelect's individually-bordered
 * chips -- an accent-filled pill slides behind whichever option is active.
 * Always exactly one option selected (deselecting the active one is a
 * no-op), unlike ChipSelect which allows clearing to `undefined`.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ...props
}: SegmentedControlProps<T>) {
  const activeIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );

  return (
    <ToggleGroupPrimitive
      data-slot="segmented-control"
      value={[value]}
      onValueChange={(next) => {
        if (next.length > 0) onChange(next[0] as T);
      }}
      aria-label={props["aria-label"]}
      className="relative grid rounded-full border border-border bg-muted p-1"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      <div
        aria-hidden="true"
        className="absolute top-1 bottom-1 left-1 rounded-full bg-primary transition-transform duration-(--duration-base) ease-(--ease-standard)"
        style={{
          width: `calc((100% - 0.5rem) / ${options.length})`,
          transform: `translateX(${activeIndex * 100}%)`,
        }}
      />
      {options.map((option) => {
        const Icon = option.icon;
        const active = option.value === value;
        return (
          <TogglePrimitive
            key={option.value}
            data-slot="segmented-control-item"
            value={option.value}
            disabled={option.disabled}
            title={option.disabled ? option.disabledReason : undefined}
            className={cn(
              // docs/design-system.md's 44px touch-target floor, vertically
              // only -- adjacent segments sit flush with no horizontal gap
              // (one continuous track, unlike ChipSelect's separately
              // bordered chips), so only the 32px height needs compensating.
              "relative z-10 flex h-8 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors duration-(--duration-fast) outline-none select-none before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40",
              active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {Icon && <Icon className="size-3.5" aria-hidden="true" />}
            {option.label}
          </TogglePrimitive>
        );
      })}
    </ToggleGroupPrimitive>
  );
}
