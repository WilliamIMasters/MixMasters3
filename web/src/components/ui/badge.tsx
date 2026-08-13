import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center rounded-full px-2 py-0.5 text-xs",
  {
    variants: {
      variant: {
        // Generic/informational badge (cocktail tags, "Classic", etc.) --
        // neutral by default per docs/design-system.md's Badge component
        // note: "not accent-colored -- badges are informational, not
        // actionable".
        default: "bg-muted font-medium text-muted-foreground",
        // Role badges climb in emphasis (bartender -> supervisor ->
        // manager) using ONLY neutral tokens -- border weight, text
        // weight/tone, muted vs. default background. docs/design-system.md
        // is explicit that --color-accent is a single app-wide accent, so a
        // green/blue/red-per-role palette is off the table here.
        bartender:
          "border border-border bg-transparent font-medium text-muted-foreground",
        supervisor: "border border-border bg-muted font-medium text-foreground",
        manager:
          "border border-foreground/20 bg-secondary font-semibold text-secondary-foreground",
        // Owner is an orthogonal singleton flag layered on top of a role
        // (orgs-ui-design.md §3.2), not a role tier itself -- it's the one
        // place this component spends the app's single accent color, and
        // only as a subtle border/tint, per design-system.md's "used
        // sparingly" rule for --color-accent.
        owner: "border border-primary/50 bg-primary/10 font-semibold text-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant, className }))}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
