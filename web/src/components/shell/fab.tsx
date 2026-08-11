"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

/** Always-available shortcut to start a new spec. A real `<Link>`, not a
 * wrapped `Button` -- `Button` renders a base-ui `<button>`, and a
 * navigational floating action should be a genuine anchor (right-click/
 * open-in-new-tab, no synthetic onClick navigation). TooltipTrigger's
 * `render` prop merges hover/focus listeners onto that same anchor rather
 * than swapping in a different element, so this holds under the tooltip
 * too. Hidden on the create screen itself -- redundant chrome pointing at
 * the page already open, directly above that page's own sticky Save bar. */
export function Fab() {
  const pathname = usePathname();

  if (pathname === "/cocktails/new") {
    return null;
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Link
            href="/cocktails/new"
            aria-label="New cocktail"
            className="fixed right-6 bottom-20 z-(--z-sticky) flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground outline-none transition-all duration-(--duration-fast) hover:bg-primary/80 active:scale-97 active:bg-primary/70 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
          />
        }
      >
        <Plus className="size-6" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side="left">New cocktail</TooltipContent>
    </Tooltip>
  );
}
