# Product Requirements — Cocktail Spec App

## Overview

A self-hosted web app, installable as a PWA, for bars and individual bartenders to create, manage, and search cocktail specs. Organisations maintain shared spec libraries (menus/collections) with role-based access control. Ships with a seeded reference library, **Mix Masters Classics**, so there's always a baseline of classic recipes available even for a brand-new bar with an empty library.

**Primary constraint: speed of cocktail creation is the #1 UX requirement.**

---

## User Types

| User       | Description                                              |
|------------|------------------------------------------------------------|
| Individual | Any registered user with a personal spec library          |
| Bartender  | Org member — view-only access to org cocktails            |
| Supervisor | Org member — can create/edit/delete org cocktails, manage collections |
| Manager    | Org member — full access + user management                |

A user can belong to multiple orgs, each with an independent role.

---

## Core Features

### 1. Authentication
- Register / login / logout
- Profile management (username, avatar)
- Session handling via short-lived access tokens + rotating refresh tokens

### 2. Cocktail Management
**Create a cocktail spec** (must be fast — target < 60 seconds):
- Name (required)
- Description (optional)
- Method / Glassware / Ice — quick-select chips
- Garnish, prep notes — free text, optional
- Tags — multi-select, free entry
- Ingredients list: ingredient (autocomplete) + qty + unit + optional note per line; keyboard-friendly add/reorder/remove flow

**Edit / Delete** — supervisor+ for org cocktails, owner for personal. Never permitted on Mix Masters Classics specs regardless of role.

**View** — full spec display, printable/shareable layout

### 3. Search
Three scopes:
- **My Specs** — personal cocktails
- **Org Specs** — current org's cocktails (org switcher if in multiple orgs)
- **All** — personal + all orgs + Mix Masters Classics

Standard filters: name, glassware, method, tags, ingredient (hierarchy-aware).

**Advanced Ingredient Search:**
- **Must include**: all listed ingredients required (hierarchy-aware)
- **Can include**: optional preference filter
- Searching "Whiskey" returns cocktails with Bourbon, Scotch, Jack Daniel's, etc.

### 4. Ingredient Hierarchy
- Ingredients have an optional parent (self-referencing tree)
- Example: Spirit → Whiskey → Bourbon → Jack Daniel's
- Admin/seeder-managed only — users cannot add or edit ingredients
- Full tree cached locally (Dexie/IndexedDB) for instant autocomplete

### 5. Mix Masters Classics (seeded reference library)
- Provisioned by a one-time, idempotent seeder alongside the full ingredient catalog
- A read-only system org: not invite-joinable, not editable/deletable by any user regardless of role
- Surfaces naturally in the **All** search scope alongside personal and org results, visually badged as "Classic" so it's never confused with a bar's own stock
- Not included in **My Specs** or **Org Specs** scopes, and not clonable into a personal/org library in v1

### 6. Organisations
- Create an org (creator becomes first manager)
- Invite others via invite code
- Each org has: name, description, member list with roles, collections

**Manager actions:** add/remove members, change member roles, edit org details

### 7. Collections (Menus)
- Org-scoped groupings of cocktail specs (e.g. "Summer Menu 2025", "Classics")
- Create / rename / delete — supervisor+
- Assign cocktails to a collection when creating/editing
- Browse cocktails by collection

---

## Non-Functional Requirements

| Requirement              | Target                                                    |
|---------------------------|-------------------------------------------------------------|
| Cocktail creation          | Full spec completable in < 60 seconds                       |
| Ingredient autocomplete    | Response < 200ms (Dexie client cache + Redis-backed server resolution) |
| Platform                   | Web, installable as a PWA                                    |
| Offline                    | View-only — cached specs and ingredient tree readable offline; all writes require connectivity |
| Scalability                 | Paginate all list views (max 20 items per page)              |
| Self-hosting                | Full stack deployable via a single Docker Compose file       |

---

## Out of Scope (v1)

- Native iOS/Android apps (PWA covers mobile via the browser)
- Public cocktail discovery / social feed beyond Mix Masters Classics
- Custom ingredient creation by users/orgs
- Cloning/forking a Mix Masters Classics spec into a personal or org library
- Offline write support (queued mutations / background sync)
- Cocktail images
- Pricing / cost tracking
- Printing / PDF export
