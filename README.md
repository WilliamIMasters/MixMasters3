# MixMasters3

MixMasters3 is a cocktail spec manager for bartenders and bar teams. You can build a library of cocktail recipes, browse and filter them, and share them with your organisation (bar, venue or team) through memberships and invites.

The project has three parts:

| Directory | What it is |
| --- | --- |
| [`mix_masters3_flutter/`](mix_masters3_flutter) | The Flutter client app (Android, iOS, web, Windows, macOS, Linux) |
| [`pocketbase/`](pocketbase) | [PocketBase](https://pocketbase.io) backend migrations that define the database schema |
| [`pocketbase_seeder/`](pocketbase_seeder) | A Dart CLI that fills PocketBase with starter ingredients and classic cocktails |

## Features

- **Auth**: sign up and log in against the PocketBase `users` collection.
- **Home**: featured cocktails, recently viewed cocktails and quick actions.
- **Browse**: search cocktails, filter by scope (All / Mine / Org), glassware and tags, and sort by recently edited, name or ingredient count.
- **Cocktails**: view, create and edit specs, including ingredient lines, method, glassware, ice, garnish, prep notes and tags (classic, signature, seasonal, shaken, stirred, spirit-forward, citrus-forward, refreshing, low-ABV, non-alcoholic).
- **Ingredients**: a hierarchical ingredient list, where each ingredient can have a parent (for example *London Dry Gin* → *Gin*).
- **Organisations**: create an organisation, invite members by email, manage members and roles (`owner`, `manager`, `bartender`), and see organisation stats.
- **Account**: profile overview and log out.

## Tech stack

- Flutter / Dart (SDK `^3.8.1`), Material 3 with a dark theme
- [`pocketbase`](https://pub.dev/packages/pocketbase) Dart SDK `^0.23.0`
- PocketBase backend, with the schema kept as JS migrations

## Getting started

### Prerequisites

- [Flutter SDK](https://docs.flutter.dev/get-started/install) (Dart 3.8.1 or later)
- The [PocketBase](https://pocketbase.io/docs/) binary (v0.23 or later, since the migrations use the newer `migrate((app) => …)` API)

### 1. Run the backend

Download the PocketBase executable for your platform and put it in the `pocketbase/` directory. The binary and `pb_data/` are ignored by git. Then start it:

```bash
cd pocketbase
./pocketbase serve
```

On first start, PocketBase applies the migrations in `pb_migrations/`. This creates the `ingredients`, `cocktails`, `organizations`, `memberships` and `invites` collections. Open the admin dashboard at <http://127.0.0.1:8090/_/> and create a superuser account.

### 2. Seed starter data (optional)

The seeder adds a large starter ingredient set and a collection of classic cocktails, owned by a system user.

```bash
cd pocketbase_seeder
dart pub get
PB_SUPERUSER_EMAIL=you@example.com PB_SUPERUSER_PASSWORD=yourpassword dart run bin/seed.dart
```

See [`pocketbase_seeder/README.md`](pocketbase_seeder/README.md) for all supported environment variables and the schema it expects.

### 3. Run the app

```bash
cd mix_masters3_flutter
flutter pub get
flutter run
```

Pick a device or platform when prompted (for example `flutter run -d chrome` or `flutter run -d windows`).

## Configuration

App configuration is in `mix_masters3_flutter/lib/core/config/`:

- **`pocketbase_config.dart`**: the PocketBase base URL (default `http://127.0.0.1:8090`) plus the collection and field names the app uses.
  - On the Android emulator, `127.0.0.1` points to the emulator itself. Use `http://10.0.2.2:8090` instead, or your machine's LAN IP for a physical device.
- **`app_config.dart`**: the number of recently viewed items to keep, and the record IDs of the cocktails featured on the Home page. Update `featuredCocktailIds` to match records in your own database.

## Project structure

The Flutter app is organised by feature, and each feature has `data` (PocketBase repositories), `domain` (models) and `presentation` (pages and widgets) layers:

```
mix_masters3_flutter/lib/
├── main.dart
├── app/                 # MaterialApp, theme, auth gate
├── core/config/         # PocketBase and app settings
└── features/
    ├── auth/            # Login / sign up
    ├── navigation/      # Bottom-nav shell (Home, Browse, Organisation, Account)
    ├── home/
    ├── browse/
    ├── cocktails/       # Models, repository, view/editor pages, recently viewed store
    ├── ingredients/
    ├── organization/    # Organisations, memberships, invites
    ├── library/
    └── account/
```

## Data model

| Collection | Key fields |
| --- | --- |
| `ingredients` | `name`, `parentIngredient` → `ingredients` |
| `cocktails` | `name`, `description`, `method`, `glassware`, `ice`, `garnish`, `prepNotes`, `ingredientLines` (JSON), `tags`, `lastEdited`, `owner` → `users` |
| `organizations` | `name`, `description`, `owner` → `users` |
| `memberships` | `organization` → `organizations`, `member` → `users`, `roles`, `joinedAt` |
| `invites` | `organization` → `organizations`, `invitedEmail`, `status` (`pending` / `accepted` / `rejected` / `revoked`) |

To change the schema, use the PocketBase admin UI while running in dev mode. PocketBase writes a new migration file to `pocketbase/pb_migrations/`, which you then commit.

## Status

This project is in early development (`v0.1.0`). Some screens are still placeholders: the Account stats, and organisation menus, which the app references but which have no backend collection yet.
