import { Martini } from "lucide-react"

import { cn } from "@/lib/utils"

/** Shared wordmark for the app shell header and the (auth) layout -- avoids
 * duplicating the icon+text treatment in two places. `label` defaults to the
 * app name (used on (auth) screens); the authenticated shell overrides it
 * with the current page's name instead. */
function BrandMark({ className, label = "Cocktail Spec App" }: { className?: string; label?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold text-foreground", className)}>
      <Martini className="size-5 text-primary" aria-hidden="true" />
      {label}
    </span>
  )
}

export { BrandMark }
