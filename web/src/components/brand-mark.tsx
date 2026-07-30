import { Martini } from "lucide-react"

import { cn } from "@/lib/utils"

/** Shared wordmark for the app shell header and the (auth) layout -- avoids
 * duplicating the "Cocktail Spec App" text treatment in two places. */
function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold text-foreground", className)}>
      <Martini className="size-5 text-primary" aria-hidden="true" />
      Cocktail Spec App
    </span>
  )
}

export { BrandMark }
