# Architecture

## Overview

Feature-first Flutter app with a strict layered architecture: **UI → Providers → Repositories → PocketBase SDK**.

No layer may skip its neighbour. Widgets never touch repositories. Repositories never touch UI.

---

## Layer Responsibilities

### UI Layer (`features/*/screens/`, `features/*/widgets/`)
- Renders state from Riverpod providers
- Dispatches user actions to notifiers
- Handles loading/error states via `AsyncValue`
- No business logic

### Provider Layer (`features/*/providers/`)
- Riverpod `@riverpod` code-generated providers and notifiers
- Orchestrates calls to repositories
- Manages local UI state (e.g. form state, selected filters)
- Transforms repository data for display

### Repository Layer (`data/repositories/`)
- Single source of truth for all data operations
- Abstracts PocketBase API calls
- Handles caching (Isar) and cache invalidation
- Returns typed Dart models, never raw PocketBase records
- All error handling and mapping happens here

### Service Layer (`data/services/`)
- `PocketBaseService` — initialises and exposes the `PocketBase` client singleton
- `AuthService` — wraps PocketBase auth, exposes current user stream
- No business logic

---

## State Management

**Riverpod** with code generation throughout.

- Use `@riverpod` annotation on all providers
- `AsyncNotifier` / `Notifier` for complex state
- `FutureProvider` / `StreamProvider` for read-only async data
- Never use `StateProvider` for anything non-trivial
- Keep providers as small as possible — one responsibility each

---

## Navigation

**GoRouter** with named routes. All navigation via `context.go()` or `context.push()`.

Route definitions live in `core/router/app_router.dart`. Add new routes there — not scattered across files.

---

## Local Caching (Isar)

Performance is critical. The ingredient tree and frequently accessed cocktails are cached locally in Isar.

- `IngredientsRepository` pre-loads the full ingredient tree into Isar on first launch and refreshes periodically
- Ingredient autocomplete always queries Isar, never PocketBase directly
- Cocktail search runs against PocketBase but ingredient hierarchy resolution uses the local Isar cache

---

## Cocktail Creation — Speed Requirements

The #1 UX goal: a full cocktail spec should be creatable in under 60 seconds.

Design decisions that support this:
- Ingredient autocomplete is instant (local Isar cache)
- Most fields use quick-select chips (glassware, method, ice) rather than free text where possible
- Form auto-saves draft state so the user never loses progress
- Ingredient line items can be added with keyboard-only flow (no tapping around)

---

## Offline Behaviour

- Ingredient list is always available offline (Isar cache)
- Read-only cocktail viewing should work for recently viewed specs (Isar cache)
- Mutations (create/edit/delete) require connectivity — show appropriate error state if offline

---

## Error Handling

- All repository methods return `Either<Failure, T>` or throw typed exceptions — never raw PocketBase errors
- UI handles errors via Riverpod's `AsyncValue.error`
- Use the `logger` package for all debug/error logging — no `print()`

---

## Testing Strategy

| Layer        | Test type        | Location                       |
|--------------|------------------|--------------------------------|
| Repositories | Unit tests       | `test/repositories/`           |
| Providers    | Unit tests       | `test/providers/`              |
| Screens      | Widget tests     | `test/features/*/`             |
| Critical flows | Integration tests | `integration_test/`          |

Mock PocketBase via a `FakePocketBaseService` — never hit real PocketBase in tests.
