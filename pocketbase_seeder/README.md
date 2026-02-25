# PocketBase Seeder

Seeds a PocketBase instance with:
- A large starter ingredient set (with parent ingredient hierarchy)
- Classic cocktails assigned to a designated `sys` user

## Run

```bash
cd pocketbase_seeder
dart pub get
dart run bin/seed.dart
```

## Environment Variables

- `PB_URL` (default: `http://127.0.0.1:8090`)
- `PB_SUPERUSER_EMAIL` (required)
- `PB_SUPERUSER_PASSWORD` (required)
- `PB_USERS_COLLECTION` (default: `users`)
- `PB_INGREDIENTS_COLLECTION` (default: `ingredients`)
- `PB_COCKTAILS_COLLECTION` (default: `cocktails`)
- `PB_OWNER_FIELD` (default: `owner`)
- `PB_INGREDIENT_PARENT_FIELD` (default: `parentIngredient`)
- `PB_SYS_USER_EMAIL` (default: `sys@mixmasters.local`)
- `PB_SYS_USER_PASSWORD` (default: `ChangeMe123!`)
- `PB_SYS_USER_NAME` (default: `System User`)

## PocketBase Schema Expectations

- `ingredients` collection:
  - `name` (text)
  - `parentIngredient` (relation -> `ingredients`, optional)
- `cocktails` collection:
  - `name` (text)
  - `description`, `method`, `glassware`, `ice`, `garnish`, `prepNotes` (text)
  - `ingredientLines` (json)
  - `tags` (json or multi-select)
  - `lastEdited` (date)
  - `owner` (relation -> `users`)

If your field names differ, set the corresponding env vars.
