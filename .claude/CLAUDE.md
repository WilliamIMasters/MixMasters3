# Cocktail Spec App — Claude Code Context

A Flutter mobile app (iOS + Android) for creating, managing, and searching cocktail specs. Organisations (bars/venues) can manage shared menus; users can have personal specs too. The #1 UX requirement is **speed of cocktail creation**.

Backend: PocketBase (self-hosted) for auth, database, and CRUD.

---

## Commands

```bash
# Run app
flutter run

# Run on specific device
flutter run -d ios
flutter run -d android

# Build
flutter build ios
flutter build apk

# Tests
flutter test                        # unit + widget tests
flutter test integration_test/      # integration tests

# Code generation (after model changes)
dart run build_runner build --delete-conflicting-outputs

# Lint
flutter analyze
dart format .
```

---

## Architecture

Feature-first folder structure. Each feature is self-contained with its own models, providers, screens, and widgets.

```
lib/
├── core/                  # App-wide utilities, theme, routing
│   ├── constants/
│   ├── extensions/
│   ├── router/            # GoRouter config
│   ├── theme/
│   └── utils/
├── data/
│   ├── models/            # Dart data classes (freezed)
│   ├── repositories/      # Data access layer (abstracts PocketBase)
│   └── services/          # PocketBase client, auth service
├── features/
│   ├── auth/              # Login, register, profile
│   ├── cocktails/         # Create, edit, view, delete specs
│   ├── search/            # All search modes (name, ingredient, etc.)
│   ├── organisations/     # Org creation, settings, member management
│   ├── collections/       # Menus / collection management
│   └── ingredients/       # Ingredient browsing (read-only; admin-managed)
└── shared/
    ├── widgets/           # Reusable UI components
    └── providers/         # Shared Riverpod providers
```

See `docs/architecture.md` for deeper explanation.

---

## Tech Stack

- **Flutter** (latest stable)
- **Riverpod** — state management (use `@riverpod` code generation)
- **GoRouter** — navigation
- **Freezed** — immutable data models + unions
- **PocketBase Dart SDK** — backend client
- **Isar** — local caching for offline/performance
- **go_router**, **flutter_riverpod**, **riverpod_annotation** — core deps

---

## Key Domain Concepts

### Ingredient Hierarchy
Ingredients form a parent→child tree (e.g. Spirit → Whiskey → Bourbon → Jack Daniels). When searching "must contain Whiskey", all descendants match. Always traverse the full hierarchy when resolving ingredient searches — see `docs/data-model.md` for the schema.

### Org Roles
Three roles per org membership:
- `bartender` — view only
- `supervisor` — create / edit / delete cocktails
- `manager` — supervisor permissions + manage members and roles

A user can be a member of multiple orgs simultaneously.

### Search Modes
Users switch between three scopes: **My Specs**, **Org Specs**, **All**. The advanced ingredient search supports **must include** / **can include** ingredient lists with hierarchy resolution.

---

## Coding Conventions

- Use **Riverpod code generation** (`@riverpod`) — never hand-write providers
- All models use **Freezed** — no mutable state in data classes
- Repositories are the only place PocketBase is called — never call `pb` directly from UI
- Screens own no business logic — delegate to notifiers/providers
- Name files with snake_case; classes with PascalCase
- Prefer `AsyncValue` for all async state — handle loading/error explicitly in UI
- No `print()` — use `logger` package
- Write widget tests for every screen; unit tests for all repository methods

---

## Performance Rules (Critical)

- Cocktail creation must be completable in **under 60 seconds** for a typical spec
- Ingredient search/autocomplete must respond in **< 200ms** — use local Isar cache
- Avoid unnecessary rebuilds — scope Riverpod providers tightly
- Paginate all list views — never load unbounded collections

---

## PocketBase Notes

- Collections: `users`, `orgs`, `org_members`, `collections`, `cocktails`, `cocktail_ingredients`, `ingredients`
- Auth is PocketBase's built-in user auth
- `org_members` join table carries the `role` field
- Ingredient hierarchy stored as `parent_id` self-reference on `ingredients`
- See `docs/data-model.md` for full schema and `docs/pocketbase-rules.md` for access rule patterns

---

## What Claude Gets Wrong (Avoid These)

- Don't call PocketBase directly in widgets or providers — always go through the repository layer
- Don't use `setState` — this is a Riverpod app
- Don't create providers without `@riverpod` annotation
- Don't resolve ingredient hierarchy in the UI — that logic belongs in the search repository
- Don't use `Navigator.push` — use GoRouter's `context.go()` / `context.push()`
