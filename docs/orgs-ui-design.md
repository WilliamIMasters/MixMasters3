# Orgs UI — Design Document

**Stack context:** Next.js (App Router) + TypeScript + Tailwind + shadcn/ui, dark-first design system (copper/graphite, amber accent, jigger-line motif). Role model: `bartender` / `supervisor` / `manager`, plus a singleton `owner` flag on one manager per org (see §3.2).

**Status:** Draft for review before milestone breakdown.

---

## 1. Scope & Key Decision

This document covers two screens:

1. **Orgs List** (`/orgs`) — entry point, replaces the old org multi-selector pattern.
2. **Org Detail** (`/orgs/[orgId]`) — members + menus for a single org.

**Decision: remove the org multi-selector.** The multi-selector (a persistent dropdown/switcher for "which org am I acting on") is redundant once the Orgs tab itself lists every org the user belongs to as a navigable card. Org context becomes a *route-level* concept (`/orgs/[orgId]`) rather than a *global* one. This simplifies state management — no global "active org" to keep in sync across the app.

**Search scope decision:** the "Org Specs" scope (and "All") does **not** need its own org picker. For now, selecting "Org Specs" or "All" in search aggregates cocktails across *every* org the user is a member of — there's no per-org narrowing at the search level. If per-org filtering within search is wanted later, it can be added as a filter chip within results rather than reviving a global selector. This resolves the follow-up flagged in the previous draft.

**System org exclusion:** the seeded "Mix Masters Classics" reference org (`org_type = 'system'`) is a content library, not a real membership, and does **not** appear in `/orgs` or count toward the user's org list. It still surfaces naturally through the "All" search scope per its existing design.

---

## 2. Screen: Orgs List (`/orgs`)

### 2.1 Structure (top to bottom)

1. Page header — "Orgs" + optional "Create Org" primary action (top right, always visible; org creation isn't role-gated since any user can create one and becomes its first manager).
2. **Invite notification card(s)** — zero or more, rendered above the org list when pending invites exist.
3. **Org card grid/list** — one card per org the user is a member of.
4. Empty state if the user has zero org memberships and zero pending invites.

### 2.2 Org Card

Each card represents one org membership and is a single tap/click target that routes to `/orgs/[orgId]`.

**Contents:**
| Element | Notes |
|---|---|
| Org name | Primary text, Inter, largest weight on the card |
| Role badge | User's role in *this* org — `bartender` / `supervisor` / `manager`. Use existing role-gated token styling so it's visually consistent with role indicators elsewhere in the app |
| Member count | e.g. "8 members" |
| Menu count | e.g. "3 menus" — "menu" is the user-facing term for `collections` |
| Jigger-line divider | Use as the subtle visual divider between the name/role row and the stats row, per design system motif |

**States:**
- Default / hover / focus / active — standard interactive states per design system tokens.
- Loading — skeleton card (name + two stat placeholders) while org summary data loads.
- No skeleton flash for cached/offline-viewed orgs (Dexie) — render immediately, no spinner if data's already local.

**Data needed per card** (new lightweight summary, not the full org record):
```
orgId, orgName, userRole, memberCount, menuCount
```
This should be a single batched query/endpoint (e.g. `GET /orgs/summary`) rather than N+1 calls per card — member count and menu count are aggregates, not something to fetch per-org client-side.

### 2.3 Invite Notification Card

- Rendered once per pending invite, above the org cards, visually distinct (e.g. amber accent border/left-bar) so it reads as "needs action" rather than "informational."
- Content: inviting org's name, who invited (if available). No role shown — see §2.4.
- Tap/click → opens **Invite Response Dialog** (modal), does *not* navigate away from `/orgs`.
- Card is removed from the list optimistically on accept/decline, with rollback on error.

### 2.4 Invite Response Dialog

- Modal (shadcn `Dialog`), triggered from the notification card.
- Shows: org name, inviter (if known). No role shown — every invite joins as `bartender`, so there's nothing role-specific to display or decide on here.
- Two actions: **Accept** / **Decline**. Both are destructive-adjacent in the sense that they're final for this invite — no "are you sure" needed, but show a brief success/toast confirmation.
- On **Accept**: dialog closes, invite card disappears, a new org card appears in the list (optimistic insert, reconciled on response). If accepting fails (e.g. invite expired/already actioned), show inline error in the dialog rather than a silent toast, since the user is mid-flow.
- On **Decline**: dialog closes, invite card disappears. No confirmation dialog stack (a dialog confirming a dialog is unnecessary friction).

### 2.5 Empty States

| Condition | Content |
|---|---|
| No orgs, no invites | "You're not part of any orgs yet." + Create Org CTA |
| No orgs, but pending invite(s) | Show invite card(s) only, with a lighter secondary line noting they'll see their orgs here once they accept |

---

## 3. Screen: Org Detail (`/orgs/[orgId]`)

### 3.1 Header (always visible, not part of tabs)

- Org name (large, page-level heading)
- Generic org info: description, member count, menu count, created date — a compact metadata row beneath the name. This is the same data as the card, so it can render instantly from the list's cached summary while the fuller detail (description, etc.) streams in.
- No org-level primary action lives in the header — actions belong to their respective tab (invite lives in Members, create-menu lives in Menus) to avoid ambiguity about what a header-level button would even do.

### 3.2 Tabs

Two tabs, shadcn `Tabs`, directly beneath the header: **Members** | **Menus**.

Tab state should be reflected in the URL (`?tab=members` / `?tab=menus`) so links/back-navigation work predictably — useful since the invite flow and menu-creation flow will likely deep-link here.

#### Members Tab

- **Invite input bar** at the top — role-gated to `manager` only (per the existing permissions table: only managers manage members/roles, which invitations are an extension of).
  - Not shown at all to `bartender`/`supervisor` — omit rather than show-disabled, to avoid explaining a permission model to users who'll never need it.
  - Input: email or username lookup + "Send Invite" button. **No role selector at invite time** — every invitee joins as `bartender` regardless of who sends the invite or what they intended; role changes happen afterward, from the member list, using the same promote/demote controls a manager already has for any other member. This keeps the invite flow to a single field and avoids a second place where roles get set.
  - Sent invites should show some lightweight pending-state affordance (e.g. a "Pending" row appended below existing members, greyed/secondary text) so a manager isn't left wondering if it worked.
- **Member list** below: each row shows member name/avatar, role (as an editable dropdown for managers, static badge for everyone else), an **Owner badge** on whichever row holds ownership, and join date. Managers get a remove action per row, subject to the ownership rule below.
- Pagination per existing app-wide list rules if member count is large.

#### Ownership Model

Every org always has exactly one **owner**, a singleton status layered on top of the role system rather than a fourth role tier — the owner is still `manager`-permissioned for day-to-day purposes, but carries an additional flag that guarantees someone is always ultimately accountable for the org.

- **Always exactly one owner.** Enforced at creation (the org creator is the initial owner) and preserved through every subsequent mutation.
- **The owner cannot remove or demote themself** out of the org while they hold ownership. The "Remove" and "change role" controls are disabled/hidden on the owner's own row, with a tooltip pointing to Transfer Ownership.
- **Transfer Ownership**, not self-removal, is the only way an owner's status changes:
  - Available to the owner only, as an action on another member's row (e.g. "Make Owner") or a dedicated "Transfer Ownership" entry point above the member list. **Not available if the owner is the org's only member** — there's no valid recipient, so the action is simply omitted (not shown disabled-with-tooltip; there's nothing actionable to explain until a second member exists).
  - Requires a confirmation dialog — this is a high-stakes, immediate action (not reversible by undo), so a plain "are you sure" step is warranted here even though other actions in this doc skip it.
  - The recipient must already be a member; if they're not already `manager`, transferring ownership to them should also promote them to `manager` in the same action (an owner who isn't a manager doesn't make sense permission-wise).
  - Once transferred, the previous owner keeps their prior role (still `manager` unless separately changed) — they simply lose the owner flag and its restriction.
- **This replaces the earlier "last manager removal" open question.** There's no longer an ambiguous "zero managers" state to guard against — the constraint is simpler and absolute: ownership can only move, never disappear. A manager who isn't the owner can still be freely demoted or removed by the owner (or by another manager, per existing permissions) with no special-casing.

**Data model implication (flag for architecture, not decided here):** this likely needs a mutable `owner_id` on `orgs`, distinct from `created_by` (which stays a fixed creation-audit field). Worth confirming with the data model before the Members tab ships.

#### Menus Tab

- **Create Menu** button, top right of the tab content — role-gated to `supervisor` and `manager` (matches "Create / rename / delete — supervisor+" for collections).
  - `bartender` sees the list with no create action, same omit-not-disable rule as above.
- **Menu list**: each item shows menu name, description (if any), cocktail count. Clicking a menu item navigates into the menu's cocktail list (`/orgs/[orgId]/menus/[menuId]`), which is a separate screen outside this doc's scope but should reuse the same list/card patterns for consistency.
- Empty state: "No menus yet" + inline Create Menu prompt (role-gated the same way as the button above).

### 3.3 Role-Gating Summary

| Action | bartender | supervisor | manager | owner |
|---|:---:|:---:|:---:|:---:|
| View members tab | ✅ | ✅ | ✅ | ✅ |
| Invite members | ❌ | ❌ | ✅ | ✅ |
| Change member roles | ❌ | ❌ | ✅ | ✅ |
| Remove members | ❌ | ❌ | ✅ | ✅ (except self) |
| Remove/demote self | — | — | ✅ | ❌ (must transfer first) |
| Transfer ownership | ❌ | ❌ | ❌ | ✅ |
| View menus tab | ✅ | ✅ | ✅ | ✅ |
| Create menu | ❌ | ✅ | ✅ | ✅ |
| View cocktails in a menu | ✅ | ✅ | ✅ | ✅ |

"Owner" isn't a separate permission tier below manager — it's a `manager` plus the singleton ownership flag, shown as its own column here only to make the self-removal restriction and transfer action explicit.

---

## 4. Navigation Flow Summary

```
/orgs
 ├─ Invite card → Dialog (accept/decline) → stays on /orgs, list updates
 └─ Org card → /orgs/[orgId]
                ├─ Members tab → invite bar (manager only) → member list
                └─ Menus tab → Create Menu (supervisor+) → menu list
                                                             └─ Menu item → /orgs/[orgId]/menus/[menuId]
```

No global org-switcher component exists anywhere in this flow — org context is always established by navigating from `/orgs`.

---

## 5. Component Inventory (net-new)

- `OrgCard` — summary card for the list
- `InviteNotificationCard`
- `InviteResponseDialog`
- `OrgDetailHeader`
- `MemberInviteBar` (role-gated)
- `MemberListRow` (role-aware: editable vs. static role display; renders Owner badge)
- `TransferOwnershipDialog` (owner only, confirmation required)
- `MenuListItem`
- `CreateMenuButton` (role-gated)

All should consume the existing design-system interactive-state tokens (hover/focus/active/disabled/role-gated) rather than inventing new ones.

---

## 6. Offline Behaviour

Per the architecture doc, offline support is view-only via Dexie:
- Org list and org detail (members, menus) should render from Dexie cache when offline, clearly read-only.
- Invite accept/decline, member invite/role-change/remove, and menu creation are all mutations — disable these controls when offline with an inline "requires connection" affordance rather than letting the action silently fail.

---

## 7. Open Questions

1. **Invite expiry** — is there a TTL on org invites? Affects whether the "invite failed" error path in the dialog needs specific expired-invite messaging.

### Resolved this round
- Mix Masters Classics is excluded from `/orgs` — no change needed to the list logic already assumed in §2.
- "Org Specs" / "All" search scopes aggregate across all of the user's org memberships — no separate org picker needed for search (§1).
- Ownership model replaces the earlier "last manager removal" ambiguity — see §3.2 Ownership Model and the updated role-gating table in §3.3.
- Solo-org transfer edge case — "Transfer Ownership" is simply omitted when the owner has no other members to transfer to (§3.2).
- All invitees join as `bartender`; role selection happens after joining, not at invite time (§3.2, §2.4).
