"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-horizontal:flex-col",
        className
      )}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-lg p-[3px] text-muted-foreground group-data-horizontal/tabs:h-8 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none",
  {
    variants: {
      variant: {
        // border (not just the bg-muted/bg-background contrast, which is a
        // deliberately subtle 1.10:1 per docs/design-system.md) is what
        // actually separates the pill from the page -- per the doc's
        // elevation rule, separation comes from --color-border, not
        // background contrast alone.
        default: "border border-border bg-muted",
        // Material-3-style primary tab bar: full-width equal segments (like
        // SegmentedControl) with a sliding accent underline tracking the
        // active tab -- see TabsIndicator below. No per-tab chip/border;
        // the shared sliding bar is the only "this one is selected" cue,
        // which is what makes it obvious the content came from that tab
        // (the bar visibly travels from the old tab to the new one) rather
        // than the old opacity-fade indicator, which just faded in place.
        line: "w-full gap-0 border-b border-border bg-transparent p-0 group-data-horizontal/tabs:h-11",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      {variant === "line" && (
        <TabsPrimitive.Indicator
          data-slot="tabs-indicator"
          className={cn(
            // Position/size come from base-ui's real DOM measurement of the
            // active Tab element (--active-tab-left/-width CSS vars it sets
            // on this element) -- not percentage math -- so it works for
            // any number of tabs, not just two.
            "absolute bottom-0 left-(--active-tab-left) h-[3px] w-(--active-tab-width) rounded-full bg-primary transition-[left,width] duration-(--duration-base) ease-(--ease-standard)",
            "group-data-vertical/tabs:top-(--active-tab-top) group-data-vertical/tabs:left-0 group-data-vertical/tabs:h-(--active-tab-height) group-data-vertical/tabs:w-[3px] group-data-vertical/tabs:transition-[top,height]"
          )}
        />
      )}
    </TabsPrimitive.List>
  )
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-10 inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 whitespace-nowrap text-sm font-medium text-muted-foreground transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 aria-disabled:pointer-events-none aria-disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        // Default (pill) variant: a bordered chip around the active tab.
        // before:-inset-1.5 is the same invisible hit-slop technique
        // buttonVariants uses for its 32px "default" size (see
        // web/src/components/ui/button.tsx) -- brings the real tap target
        // to ~44px (docs/design-system.md's touch-target floor) without
        // inflating the visual pill past the 32px height the rest of the
        // compact UI (buttons included) uses.
        "group-data-[variant=default]/tabs-list:rounded-md group-data-[variant=default]/tabs-list:border group-data-[variant=default]/tabs-list:border-transparent group-data-[variant=default]/tabs-list:px-1.5 group-data-[variant=default]/tabs-list:py-0.5 group-data-[variant=default]/tabs-list:before:absolute group-data-[variant=default]/tabs-list:before:-inset-1.5 group-data-[variant=default]/tabs-list:before:content-[''] group-data-[variant=default]/tabs-list:data-active:border-primary/30",
        // Line (Material-style) variant: no per-tab chip at all -- the
        // shared sliding TabsIndicator bar is the only selection affordance
        // besides the label's own color/weight change. Real h-11 (44px)
        // container height already clears the touch-target floor, so no
        // hit-slop trick is needed here.
        "group-data-[variant=line]/tabs-list:bg-transparent",
        // Active state uses --primary (the copper brand accent), the token
        // docs/design-system.md reserves for "active states" -- previously
        // this was bg-background/text-foreground, which is the exact same
        // hex as the page background, so the "selected" tab barely read as
        // selected at all. No bg-primary wash on the default variant's chip:
        // computed against the actual rendered --muted backdrop, even a 10%
        // wash drops text-primary to 4.15:1 (fails WCAG AA's 4.5:1 for
        // normal text) -- text-primary directly on plain --muted measures
        // 4.79:1, which clears it (and 5.90:1 on the line variant's plain
        // page background, per docs/design-system.md's own verified figure).
        "data-active:font-semibold data-active:text-primary",
        className
      )}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants }
