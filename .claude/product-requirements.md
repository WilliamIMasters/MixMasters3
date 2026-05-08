# Product Requirements — Cocktail Spec App

## Overview

A Flutter mobile app (iOS + Android) for bars and individual bartenders to create, manage, and search cocktail specs. Organisations can maintain shared spec libraries (menus/collections) with role-based access control.

**Primary constraint: speed of cocktail creation is the #1 UX requirement.**

---

## User Types

| User       | Description                                              |
|------------|----------------------------------------------------------|
| Individual | Any registered user with a personal spec library         |
| Bartender  | Org member — view-only access to org cocktails           |
| Supervisor | Org member — can create/edit/delete org cocktails        |
| Manager    | Org member — full access + user management               |

A user can belong to multiple orgs, each with an independent role.

---

## Core Features

### 1. Authentication
- Register / login / logout
- Profile management (username, avatar)
- PocketBase auth

### 2. Cocktail Management
**Create a cocktail spec** (must be fast — target < 60 seconds):
- Name (required)
- Description (optional)
- Method (Stirred / Shaken / Built / Blended / etc.) — quick-select chips
- Glassware — quick-select chips
- Ice — quick-select chips
- Garnish (free text, optional)
- Prep notes (free text, optional)
- Tags (multi-select, free entry)
- Ingredients list:
  - Each line: ingredient (autocomplete) + qty + unit + optional note
  - Keyboard-friendly flow for rapid ingredient entry
  - Can add/reorder/remove ingredients

**Edit / Delete** — supervisor+ for org cocktails; owner for personal

**View** — full spec display, printable layout

### 3. Search
Users switch between three scopes:
- **My Specs** — personal cocktails
- **Org Specs** — current org's cocktails (org switcher if in multiple orgs)
- **All** — global search across everything

Standard search filters:
- Name (text match)
- Glassware
- Method
- Tags
- Ingredient (with hierarchy — see below)

**Advanced Ingredient Search:**
- **Must include** list: cocktail must contain all of these (hierarchy-aware)
- **Can include** list: cocktail may contain any of these (optional preference filter)
- Hierarchy-aware: searching "Whiskey" returns cocktails with Bourbon, Scotch, Jack Daniel's, etc.

### 4. Ingredient Hierarchy
- Ingredients have an optional `parent_id` (self-referencing tree)
- Example: Spirit → Whiskey → Bourbon → Jack Daniel's
- Admin-managed only — users cannot add or edit ingredients
- Full tree cached locally (Isar) for instant autocomplete

### 5. Organisations
- Create an org (user becomes first manager)
- Invite others via invite code
- Each org has:
  - Name, description
  - Member list with roles
  - Collections (menus)

**Manager actions:**
- Add/remove members
- Change member roles
- Edit org details

### 6. Collections (Menus)
- Org-scoped groupings of cocktail specs (e.g. "Summer Menu 2025", "Classics")
- Create / rename / delete — supervisor+
- Assign cocktails to a collection when creating/editing a cocktail
- Browse cocktails by collection

---

## Non-Functional Requirements

| Requirement         | Target                                               |
|---------------------|------------------------------------------------------|
| Cocktail creation   | Full spec completable in < 60 seconds                |
| Ingredient autocomplete | Response < 200ms (local Isar cache)             |
| Platform support    | iOS + Android                                        |
| Offline             | View cached specs offline; writes require connection |
| Scalability         | Paginate all list views (max 20 items per page)      |

---

## Out of Scope (v1)

- Web app
- Public cocktail discovery / social feed
- Custom ingredient creation by users/orgs
- Cocktail images
- Pricing / cost tracking
- Printing / PDF export
