# UI Redo — Milestones

**Status:** the original build (`docs/milestones.md`, milestones 0–11) is complete, including Milestone 11 (Self-Host Hardening) — no changes needed there. The milestones below are a **visual/structural rebuild of the frontend** against `docs/design-system.md` and the Milestone 6.5 component library, picking up numbering at 11 since nothing else changed for the old Milestone 11.

**Scope rule for every milestone below:** if a screen's existing data-fetching hook or business logic (from the original build) is already correct, reuse it as-is. The work here is component composition and styling — rebuilding each screen out of the Milestone 6.5 component showcase instead of ad hoc styling. Don't re-derive API calls, state management, or validation logic unless something is actually broken.

**Precondition:** Milestone 6.5 (Design System — tokens + component showcase) must be complete and screenshot-reviewed before starting any of these.

---

## 11. UI Redo — Shell & Auth

**Goal:** Rebuild the app shell and auth screens using the Milestone 6.5 component library.

**Key requirements**
- Login/register/logout screens rebuilt with the showcase's input/button components
- App shell (nav, org switcher) rebuilt with the token system — dark theme, jigger-line dividers where structurally appropriate
- Role-gated UI primitives re-verified against the new components (bartender sees no edit/delete affordances)

**Acceptance criteria**
- [ ] Screenshots at 390px and 1280px match `docs/design-system.md`'s tokens
- [ ] Existing auth logic/hooks untouched and still passing their tests
- [ ] Role-gating component tests still green

**Plan prompt**
```
Read docs/design-system.md and the Milestone 6.5 component showcase. Plan
rebuilding the shell (nav, org switcher) and auth screens (login, register,
logout) using the showcase's components. Reuse existing auth hooks/logic —
this is a styling and composition rebuild, not new auth logic.
```

**Loop prompt**
```
use a workflow to run npm run typecheck, npm run lint, and npm run test,
then take Playwright screenshots of the shell and auth screens at 390px and
1280px, and keep iterating until they match docs/design-system.md and the
existing tests still pass
```

---

## 12. UI Redo — Cocktail Creation Flow

**Goal:** Rebuild the speed-critical creation flow against the design system without regressing the 60-second target.

**Key requirements**
- Chip selectors (method/glassware/ice) rebuilt from the showcase
- Ingredient line items rebuilt using the spec-card's tabular/mono quantity styling
- Sticky bottom action bar on mobile (per the design brief's touch-target/reachability rule)
- Keyboard-only add flow and draft persistence preserved from the original build

**Acceptance criteria**
- [ ] Existing Playwright speed scenario (< 60s) still passes after the rebuild
- [ ] Existing autocomplete-timing scenario (< 200ms) still passes
- [ ] Screenshots at 390px and 1280px reviewed against `docs/design-system.md`
- [ ] Touch targets ≥ 44×44px on all chips/buttons in this flow

**Plan prompt**
```
Read docs/design-system.md and the Milestone 6.5 component showcase. Plan
rebuilding the create-cocktail screen's UI — chip selectors, ingredient line
items with mono-face quantities, sticky mobile action bar — out of the
showcase components. Reuse the existing draft-persistence and autocomplete
logic unchanged.
```

**Loop prompt**
```
use a workflow to run npm run typecheck and npm run test, then run
npm run test:e2e for the create-cocktail speed and autocomplete-timing
scenarios, and keep fixing until both still pass after the rebuild
```

---

## 13. UI Redo — Cocktail Detail / View

**Goal:** Rebuild the spec detail/view screen as the primary expression of the spec-card component, including a printable layout.

**Key requirements**
- Full spec display built from the Milestone 6.5 spec-card component
- Printable layout (print stylesheet) — legible on paper, not just screen
- "Classic" badge shown when viewing a Mix Masters Classics spec
- Role-gated edit/delete affordances (owner/supervisor+ only)

**Acceptance criteria**
- [ ] Screenshots at 390px and 1280px, plus a print-preview screenshot, reviewed against the design doc
- [ ] Component test confirms a bartender-role view shows no edit/delete controls
- [ ] Component test confirms the Classic badge appears only for system-org specs

**Plan prompt**
```
Read docs/design-system.md (spec card) and docs/product-requirements.md
(View feature). Plan rebuilding the cocktail detail screen around the
spec-card component, including a print stylesheet and the Classic badge for
Mix Masters Classics results.
```

**Loop prompt**
```
use a workflow to run npm run typecheck, npm run lint, and npm run test,
then take Playwright screenshots (including print-emulation) of the detail
screen, and keep iterating until it matches docs/design-system.md
```

---

## 14. UI Redo — Search & Browse

**Goal:** Rebuild the three-scope search UI against the design system.

**Key requirements**
- Scope switcher (My Specs / Org Specs / All), filters in URL params, rebuilt from showcase components
- Advanced must/can-include ingredient picker rebuilt with the autocomplete input component
- Results rendered as spec cards (reusing Milestone 13's component), with the Classic badge in `All` scope
- Pagination (max 20/page) using the showcase's pagination pattern

**Acceptance criteria**
- [ ] Existing E2E scenarios (Classic badge visibility per scope) still pass after the rebuild
- [ ] Screenshots at 390px and 1280px reviewed against the design doc
- [ ] Empty-results state uses the showcase's empty-state component with an actionable message

**Plan prompt**
```
Read docs/design-system.md and the Milestone 6.5 component showcase. Plan
rebuilding the search/browse screen: scope switcher, filters, must/can-include
picker, and results as spec cards, reusing the existing search-hook logic.
```

**Loop prompt**
```
use a workflow to run npm run typecheck, npm run test, and
npm run test:e2e for the search scenarios, and keep iterating (including
screenshot review) until they pass and match docs/design-system.md
```

---

## 15. UI Redo — Organisations & Collections Management

**Goal:** Rebuild org member/role management and collection CRUD screens — previously the least-styled part of the app.

**Key requirements**
- Member list with role badges and role-change controls (manager only)
- Invite-code display/regeneration
- Collection create/rename/delete (supervisor+), using showcase form components
- Manager-only affordances hidden entirely (not just disabled) for lower roles

**Acceptance criteria**
- [ ] Component tests: role matrix re-verified against the rebuilt UI (manager vs. supervisor vs. bartender views)
- [ ] Screenshots at 390px and 1280px reviewed against the design doc
- [ ] Desktop layout used here specifically (per the brief: managers get more chrome/room), while remaining visually consistent with the mobile-first screens

**Plan prompt**
```
Read docs/design-system.md and docs/data-model.md (org_members role matrix).
Plan rebuilding the org member-management and collections screens using the
Milestone 6.5 components, re-verifying role-based visibility for every
control.
```

**Loop prompt**
```
use a workflow to run npm run typecheck, npm run lint, and npm run test,
then take Playwright screenshots at 390px and 1280px, and keep iterating
until the role-gating tests pass and the screens match docs/design-system.md
```

---

## 16. UI Redo — Offline (Dexie) + PWA Polish

**Goal:** Re-skin the offline banner and cached views to the design system; verify installability still holds after the visual rebuild.

**Key requirements**
- Offline banner rebuilt from the showcase's low-key, non-modal component
- Cached (view-only) screens visually consistent with their online equivalents
- Service worker / manifest unaffected by the styling rebuild — re-verify installability, don't re-implement it

**Acceptance criteria**
- [ ] Existing offline E2E scenarios (network disabled) still pass
- [ ] Installability check still passes after the rebuild
- [ ] Screenshots of the offline banner and cached views reviewed against the design doc

**Plan prompt**
```
Read docs/design-system.md (offline banner) and docs/architecture.md
(Offline Behaviour). Plan restyling the offline banner and cached views to
the Milestone 6.5 components, without touching the underlying Dexie/service
worker logic.
```

**Loop prompt**
```
use a workflow to run npm run test:e2e for the offline and installability
scenarios, and keep fixing until they still pass after the visual rebuild
```

---

## 17. UI Consistency Audit & Final Polish

**Goal:** A final pass across every rebuilt screen checking for consistency, not per-screen correctness — the thing individual milestones can't catch.

**Key requirements**
- Every screen re-checked against `docs/design-system.md`'s Self-Critique Checklist as a set, not one at a time
- All five required states (loading, empty, error, offline, role-gated) confirmed present on every screen that needs them
- Accent color usage audited across the whole app — flag and fix any screen that introduced a second "brand" color
- Jigger-line motif usage audited for restraint (not multiplied into decoration)

**Acceptance criteria**
- [ ] A single audit document (or checklist run) confirming all screens pass the Self-Critique Checklist
- [ ] Full-app screenshot set at 390px and 1280px, reviewed end-to-end in one sitting rather than screen-by-screen
- [ ] Full `npm run test:e2e` suite green

**Plan prompt**
```
Read docs/design-system.md. Plan a full-app consistency audit across every
rebuilt screen (milestones 11–16): check the Self-Critique Checklist as a
set, confirm all five required states exist where needed, and audit accent
color and jigger-line usage app-wide for consistency.
```

**Loop prompt**
```
use a workflow to take Playwright screenshots of every screen at 390px and
1280px, run the full npm run test:e2e suite, and keep fixing inconsistencies
until the whole app matches docs/design-system.md as a coherent set
```
