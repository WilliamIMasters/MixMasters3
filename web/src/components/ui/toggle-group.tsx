"use client";

import * as React from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

import { cn } from "@/lib/utils";

function ToggleGroup({ className, ...props }: ToggleGroupPrimitive.Props) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      className={cn("flex flex-wrap gap-1.5", className)}
      {...props}
    />
  );
}

function ToggleGroupItem({ className, ...props }: TogglePrimitive.Props) {
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(
        // docs/design-system.md "Chips" component note: --radius-sm visual
        // (not a pill), 44px *hit area* while staying visually compact --
        // the before: pseudo-element extends the tappable region by 6px on
        // each side (32px visual -> 44px real target) without inflating the
        // chip itself or wrecking row density.
        "relative flex h-8 items-center rounded-sm border border-input bg-transparent px-3 text-sm whitespace-nowrap transition-colors duration-(--duration-fast) outline-none select-none before:absolute before:-inset-1.5 before:content-[''] focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-40 data-pressed:border-transparent data-pressed:bg-primary data-pressed:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
