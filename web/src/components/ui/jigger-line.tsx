import { cn } from "@/lib/utils"

/**
 * The design system's signature divider -- a calibration-tick motif
 * borrowed from a jigger's measurement lines (docs/design-system.md,
 * "Signature Element: The Jigger Line"). This is the one place the design
 * allows a small flourish -- use it sparingly, as a structural divider, not
 * decoration. A loading-state (sweeping animation) variant is a later
 * milestone's concern, not built here.
 */
function JiggerLine({ className }: { className?: string }) {
  return (
    <div
      role="separator"
      aria-hidden="true"
      className={cn("h-2 w-full border-b border-border", className)}
      style={{
        backgroundImage:
          "repeating-linear-gradient(to right, var(--color-border) 0, var(--color-border) 1px, transparent 1px, transparent 12px)",
        backgroundPosition: "bottom",
        backgroundRepeat: "repeat-x",
        backgroundSize: "100% 6px",
      }}
    />
  )
}

export { JiggerLine }
