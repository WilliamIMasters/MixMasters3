# Design System — Cocktail Spec App

Phase A of the frontend design process: the brief and token system to build the design-system milestone against, and to keep every screen after it consistent instead of styled ad hoc.

---

## Design Brief

**Subject:** A working tool for bartenders — not a marketing site, not a general SaaS dashboard. Every screen exists to get a spec entered or found as fast as possible.

**Primary context:** Phone/tablet, held or propped up behind a bar, in dim ambient lighting, often mid-shift. Screens get glanced at, not studied. Hands may be busy or slightly wet. This is the context every layout and contrast decision should be checked against — not a well-lit desk.

**Secondary context:** Managers building/reviewing menus on desktop — lower urgency, more screen space, but should feel like the same product, not a different skin.

**The page's single job, per screen:**
- Creation flow: get a correct spec entered in under 60 seconds
- Detail/view: be legible at a glance, printable
- Search/browse: find a spec in a couple of taps
- Org/collections: infrequent, can afford slightly more chrome

**Direction:** Clean modern minimal. Given the dim-lighting context, "minimal" here means **dark-first, restrained, high-legibility** — not a light minimal aesthetic. Minimal is expressed through discipline (a tight spacing/type scale, one accent color, no decoration that doesn't carry information) rather than through a light background.

Explicitly avoiding the current AI-design defaults: not the cream+terracotta combo, not a near-black-plus-neon-accent look, not a hairline-rule broadsheet layout. The palette below is muted and grounded in bar materials (copper, oak, glass) rather than a generic dark-mode neon accent.

---

## Color Tokens

| Token | Hex | Usage |
|---|---|---|
| `--color-bg` | `#16171B` | App background — graphite, not pure black (avoids OLED smearing / harsh contrast) |
| `--color-surface` | `#1E2025` | Cards, sheets, inputs — one step up from background |
| `--color-surface-raised` | `#262930` | Modals, popovers, anything that needs to read as "above" surface |
| `--color-border` | `rgba(255,255,255,0.08)` | Hairline separators — used instead of drop shadows, which read poorly on dark backgrounds |
| `--color-text-primary` | `#F2F0EA` | Warm off-white — easier on the eyes in dim light than pure `#FFFFFF` |
| `--color-text-muted` | `#8D8F98` | Secondary text, labels, timestamps |
| `--color-accent` | `#C1893E` | Copper/amber — primary actions, active states, focus rings. Used sparingly (one accent, per the brief) |
| `--color-danger` | `#C05B4D` | Destructive action fills, icons, borders — a muted rust rather than a stock red |
| `--color-danger-text` | `#E08A7A` | **Use for danger-colored text/copy only** (error messages, validation text). `--color-danger` measures 4.13:1 on `--color-bg` and fails WCAG AA for normal text — this lighter variant clears AA. Never use `--color-danger` itself for text below 24px. |
| `--color-success` | `#6FAE7C` | Confirmation states — muted, not neon |

Accent stays a single color across the app; don't introduce a second "brand" color for variety — restraint is the point.

**Verified contrast ratios** (WCAG 2.1, computed against actual hex values — don't take token names on faith):

| Pair | Ratio | Passes |
|---|---|---|
| text-primary / bg | 15.72:1 | AAA |
| text-muted / bg | 5.56:1 | AA (normal text) |
| accent / bg (text use) | 5.90:1 | AA (normal text) |
| danger / bg (text use) | 4.13:1 | **Fails AA** — use `--color-danger-text` instead |
| success / bg | 6.84:1 | AA (normal text) |
| text-primary / surface | 14.30:1 | AAA |
| bg / surface | 1.10:1 | Deliberately subtle — separation comes from `--color-border`, not contrast, per the no-shadows rule |

Re-run this check any time a token hex value changes. Don't eyeball dark-mode contrast — compute it.

---

## Typography Tokens

| Role | Face | Notes |
|---|---|---|
| UI / headings | Inter | Clean, highly legible at small sizes, wide weight range — does the "minimal" heavy lifting |
| Body | Inter | Same face as headings, differentiated by weight/size only — one family keeps it disciplined |
| **Data (quantities, units)** | A monospace face (JetBrains Mono or IBM Plex Mono) | Tabular figures for ingredient quantities create visual rhythm down a spec list, and read faster at a glance than proportional numerals — this is the signature typographic choice, not just a technical pick |

**Font stacks** (system fallbacks matter here — the app has a defined offline state, so a font-load failure on bad bar wifi shouldn't mean invisible or layout-shifted text):
```css
--font-ui: 'Inter', -apple-system, 'Segoe UI', Roboto, sans-serif;
--font-data: 'JetBrains Mono', 'SF Mono', 'Consolas', monospace;
```
Use `font-display: swap` and set the fallback's line-height/x-height close enough to Inter's that a swap doesn't visibly reflow ingredient rows.

**Type scale** (rem, 16px base): `0.75` (caption/label) · `0.875` (body-small, data rows) · `1` (body) · `1.25` (subheading) · `1.75` (heading) · `2.5` (screen title, used sparingly — most screens don't need one)

**Line height:** `1.2` for headings/screen titles, `1.4` for body and data rows, `1.5` for description/prep-note free text. Tight line-height on data rows keeps the jigger-line rhythm consistent; looser on prose keeps it readable.

**Tabular data formatting rules** (this is the actual signature choice — the mono face alone doesn't deliver it without these):
- Use `font-variant-numeric: tabular-nums` so digits align in a fixed-width grid, not just the whole face being monospace
- Right-align quantity values, left-align units — creates a clean vertical seam down the ingredient list
- Units always lowercase, unabbreviated ambiguity avoided: `ml`, `oz`, `dash`, `barspoon` — never mix abbreviation styles within one spec
- Decimals only when the recipe needs them (`22.5 ml`, not `22.50 ml`) — trailing zeros add visual noise without adding precision anyone uses

---

## Layout & Spacing Tokens

- **Spacing scale:** 4px base unit — `4 · 8 · 12 · 16 · 24 · 32 · 48` (`--space-1` through `--space-7`)
- **Radius scale:** `--radius-sm: 4px` (chips, inputs) · `--radius-md: 8px` (buttons, small cards) · `--radius-lg: 14px` (spec cards, modals) — consistent, not fully rounded, not sharp
- **Elevation:** hairline borders (`--color-border`) over drop shadows — shadows read muddy on a dark background; a 1px border reads cleaner and cheaper
- **Touch targets:** minimum 44×44px *hit area*, no exceptions — busy/wet hands, not a mouse. This is the tappable area, not the visual size: a chip can render visually compact (per the type/radius scale) while its padding/hit-slop extends the actual touch target to 44px. Don't inflate chip visuals to hit this number and wreck row density — extend the invisible tap boundary instead.
- **Primary actions on mobile:** sticky bottom action bar (thumb-reachable), not a top-right button that requires a reach
- **Grid:** single-column mobile-first; desktop introduces a second column only where it earns it (search filters as a sidebar, not the creation flow)

**Breakpoints:**
| Token | Width | Usage |
|---|---|---|
| `--bp-mobile` | 0–599px | Default. Single column, sticky bottom bar. |
| `--bp-tablet` | 600–1023px | Still primarily single-column; more breathing room in spacing, not new layout. |
| `--bp-desktop` | 1024px+ | Second column allowed (search sidebar, manager screens). Sticky bottom bar becomes a normal inline action row. |

**Z-index scale:** `--z-base: 0` (page content) · `--z-sticky: 10` (bottom action bar, sticky headers) · `--z-offline-banner: 20` · `--z-dropdown: 30` (autocomplete results) · `--z-modal-scrim: 40` · `--z-modal: 50` · `--z-toast: 60` (always above modals — a save confirmation shouldn't be trapped behind a dialog).

**Elevation & scrim:** Hairline borders replace shadows for surface separation (per the brief), but modals/sheets sitting *over* content still need a scrim to pull focus — that's a different job than elevation and isn't solved by a border.
- `--color-scrim: rgba(10, 10, 12, 0.6)` — backdrop behind modals/sheets, sits at `--z-modal-scrim`
- Modals/popovers use `--color-surface-raised` + `--color-border`, no drop shadow, consistent with the rest of the system

**Motion:**
- `--duration-fast: 100ms` — micro-interactions (button press, chip toggle)
- `--duration-base: 200ms` — default transitions (sheet open, dropdown reveal)
- `--duration-slow: 350ms` — jigger-line loading animation, screen transitions
- `--ease-standard: cubic-bezier(0.2, 0, 0, 1)` — the default easing for all of the above
- Under `prefers-reduced-motion: reduce`: all durations collapse to `0ms` (state changes are instant) except the jigger-line loading indicator, which switches from a sweeping animation to a static pulsing-opacity treatment rather than disappearing entirely — the user still needs to know something's loading.

---

## Signature Element: The Jigger Line

A thin horizontal calibration-tick motif — borrowed from a jigger's measurement lines — used as the structural divider throughout the app: between ingredient rows in a spec, as a subtle progress indicator during creation, as the loading-state treatment. It's functional (echoes precision/measurement, the actual subject of the product) rather than decorative, and it's the one place the design allows a small flourish. Everywhere else stays quiet.

Keep it to this one recurring device — don't let it multiply into multiple motifs.

---

## Interactive States

Define these once, here — don't let each screen invent its own hover/press/disabled treatment.

| State | Treatment |
|---|---|
| **Default** | Base token colors as specified above |
| **Hover** (desktop only — no hover on touch) | Surface lightens one step (`--color-surface` → `--color-surface-raised`), or for accent-fill buttons, accent darkens ~8% |
| **Active/pressed** | Scale to 97% + accent darkens ~15%, `--duration-fast` transition — gives tactile feedback on both touch and click |
| **Focus** | 2px `--color-accent` ring, 2px offset from the element, on every interactive element without exception (not just buttons) — this is the desktop/manager accessibility floor and applies whether the trigger was keyboard or programmatic |
| **Disabled** | 40% opacity, no hover/active response, cursor `not-allowed`. Used when an action *exists but is currently unavailable* — e.g. "Save" while offline. Always pair with a reason the user can see (inline text or the offline banner), never a silent disable. |
| **Role-gated** | Not the same as disabled. If a bartender can't edit, the edit control is **not rendered at all** — no greyed-out pencil icon implying "maybe later." Disabled implies "try again later"; absence implies "not your permission level." Conflating the two teaches users to keep retrying an action that will never work for their role. |

---

## Iconography

- One icon set for the whole app (recommend Lucide — permissive license, consistent stroke weight, good coverage for the actions this app needs: plus, search, filter, chevron, etc.)
- Stroke width `1.5px` at all sizes to match Inter's weight
- Sizes: `16px` (inline with body/caption text) · `20px` (default UI icon, buttons/list rows) · `24px` (empty-state, section headers)
- Icons inherit `currentColor` — never hardcode an icon fill; let it pick up text-primary/muted/accent from context

---

## Component Notes (for the design-system milestone)

Build these once, styled to the tokens above, before touching real screens:

- **Buttons** — primary (accent fill), secondary (border only), destructive (danger fill), all built against the Interactive States table above (default/hover/active/focus/disabled)
- **Chips** — for method/glassware/ice quick-select; clear selected vs. unselected state, `--radius-sm` visual, 44px hit area per the touch-target note above
- **Spec card** — the core recurring component: name, key metadata, ingredient list with jigger-line dividers, tabular quantities in the mono face
- **Input fields** — text, number (for qty), autocomplete/combobox (ingredient search); all states from Interactive States apply, plus an explicit error state using `--color-danger` for the border and `--color-danger-text` for the message
- **Badge** — for cocktail tags (e.g. a "Classic" tag on a spec card or search result); neutral by default (`--color-surface-raised` fill, `--color-text-muted` text), not accent-colored — badges are informational, not actionable, so they shouldn't compete visually with real buttons
- **Empty state** — icon/illustration + one-line direction (see Voice below), not a bare "No results"
- **Offline banner** — persistent, low-key, not a modal interruption, sits at `--z-offline-banner`

---

## Voice & Copy Guidelines

- Active voice, plain verbs: "Save spec," not "Submit." The label on a button matches the language in the confirmation that follows it.
- Name things by what the bartender controls, not how the system works — "your specs," not "your records."
- Empty states are an invitation to act: "No specs yet — create your first one" beats "No data."
- Errors state what happened and how to fix it, without apologizing or being vague: "Couldn't save — check your connection" beats "Something went wrong."
- Sentence case throughout, no filler words.

---

## Accessibility Floor

- Responsive down to a small phone viewport — this is the primary device, not an afterthought
- Visible keyboard focus on every interactive element (relevant for desktop/manager use)
- Respect `prefers-reduced-motion` — any jigger-line animation or transition gets a reduced/static fallback
- Contrast checked specifically against dim-room viewing, not just WCAG minimums on a lab monitor — err toward more contrast than the spec requires

---

## States to Design Explicitly

Every screen in the remaining milestones needs all of these accounted for, not just the happy path: **loading**, **empty**, **error**, **offline** (view-only, per `architecture.md`), and **role-gated** (a bartender's view of a screen has no edit/delete affordances, not just disabled ones — see the `nextjs-frontend` skill).

---

## Self-Critique Checklist

Before calling the design-system milestone done, check it against this, not just against "does it compile":
- [ ] Does any part of this look like the generic default for "dark mode SaaS app"? If so, revise it.
- [ ] Is the accent color used in exactly one consistent way, not spread across multiple "brand" moments?
- [ ] Does the jigger-line motif appear with restraint, not decoratively multiplied?
- [ ] Re-run the contrast check in this doc against the actual rendered hex values — not just the token table — if any color changed during build
- [ ] Does every interactive element (not just buttons) show a visible focus ring?
- [ ] Are role-gated affordances actually absent from the DOM, not just visually disabled?
- [ ] Does disabling an action (e.g. offline) always show *why*, not just a greyed-out control?
- [ ] Take actual screenshots (Playwright, or the Desktop app's live preview) of the component showcase at both phone and desktop widths, in the dark theme, and look at them — don't approve from code alone.
