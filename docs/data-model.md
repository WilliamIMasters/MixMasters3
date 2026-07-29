# Data Model

Full schema for the Postgres database, owned by `api/crates/db` and versioned via `sqlx migrate`.

---

## Seed Constants

Defined once in `db::seed_constants` and used by the seeder and nowhere else (application code should check `org_type`, not this ID):

```rust
pub const MIX_MASTERS_CLASSICS_ORG_ID: Uuid =
    uuid!("00000000-0000-0000-0000-000000000001");
```

---

## Tables

### `users`
| Field         | Type        | Notes                                  |
|---------------|-------------|------------------------------------------|
| id            | uuid        | PK                                       |
| email         | text        | unique                                   |
| username      | text        | display name                             |
| password_hash | text        | argon2id                                 |
| avatar_url    | text        | optional                                 |
| created_at    | timestamptz | default now()                            |

### `refresh_tokens` (Redis-backed, not a Postgres table)
Refresh tokens are stored hashed in Redis with a TTL matching their expiry (`refresh:<user_id>:<token_id>`), enabling O(1) revocation on logout/password change. Access tokens are short-lived JWTs (~15 min), never persisted server-side.

---

### `ingredients`
| Field       | Type      | Notes                                          |
|-------------|-----------|--------------------------------------------------|
| id          | uuid      | PK                                               |
| name        | text      | e.g. "Jack Daniel's", "Bourbon", "Whiskey"       |
| parent_id   | uuid      | FK → `ingredients.id`, nullable (self-reference) |
| category    | text      | e.g. "Spirit", "Liqueur", "Juice", "Syrup"       |
| description | text      | optional                                          |

Admin/seeder-managed only — no user- or org-facing create/edit endpoints in v1.

**Hierarchy resolution:** recursive CTE, e.g.

```sql
WITH RECURSIVE descendants AS (
    SELECT id FROM ingredients WHERE id = $1
    UNION ALL
    SELECT i.id FROM ingredients i
    JOIN descendants d ON i.parent_id = d.id
)
SELECT id FROM descendants;
```

Cache the resolved descendant-ID set per ingredient in Redis (`ingredient_descendants:<id>`), invalidated whenever the seeder or an admin path touches `ingredients`. This is what keeps hierarchy-aware search/autocomplete under the 200ms target without a materialized closure table in v1 — revisit a closure table only if profiling shows the CTE is the bottleneck at scale.

---

### `orgs`
| Field       | Type        | Notes                                                        |
|-------------|-------------|-----------------------------------------------------------------|
| id          | uuid        | PK                                                               |
| name        | text        |                                                                   |
| description | text        | optional                                                         |
| org_type    | text        | enum: `'standard'` \| `'system'` — see below                    |
| created_by  | uuid        | FK → `users.id`, nullable for system orgs                       |
| invite_code | text        | nullable — system orgs have none                                 |
| created_at  | timestamptz | default now()                                                    |

`org_type` is the authorization source of truth:
- `'standard'`: normal org lifecycle — invite-joinable, writable by supervisor+/manager per the usual rules
- `'system'`: exactly one row in v1 (Mix Masters Classics, at `MIX_MASTERS_CLASSICS_ORG_ID`). Never invite-joinable. Every mutation path (create/edit/delete cocktail, collection, membership) checks `org_type != 'system'` in the shared authorization middleware — a single general rule rather than ID comparisons scattered through handlers. Enforce this again with a Postgres trigger or `CHECK`-adjacent guard at the DB layer as defense in depth, not just in the API.

A future second seeded pack (e.g. a regional classics set) is just another `org_type = 'system'` row — no schema change needed.

---

### `org_members`
| Field      | Type        | Notes                                              |
|------------|-------------|------------------------------------------------------|
| id         | uuid        | PK                                                    |
| org_id     | uuid        | FK → `orgs.id`                                        |
| user_id    | uuid        | FK → `users.id`                                       |
| role       | text        | enum: `bartender` \| `supervisor` \| `manager`        |
| joined_at  | timestamptz | default now()                                          |

Unique constraint: `(org_id, user_id)`. No rows exist for the system org — membership is meaningless for it.

**Role permissions**
| Action                            | bartender | supervisor | manager |
|-------------------------------------|-----------|------------|---------|
| View org cocktails                  | ✅        | ✅         | ✅      |
| Create / edit / delete cocktails    | ❌        | ✅         | ✅      |
| Manage collections                  | ❌        | ✅         | ✅      |
| Manage members & roles              | ❌        | ❌         | ✅      |
| Add / remove users from org         | ❌        | ❌         | ✅      |

---

### `cocktails`
| Field          | Type        | Notes                                             |
|----------------|-------------|------------------------------------------------------|
| id             | uuid        | PK                                                     |
| name           | text        | required                                               |
| description    | text        | optional                                               |
| method         | text        | e.g. "Stirred", "Shaken", "Built", "Blended"          |
| glassware      | text        | e.g. "Coupe", "Rocks", "Highball"                     |
| ice            | text        | e.g. "Cubed", "Crushed", "None"                       |
| garnish        | text        | optional                                               |
| prep_notes     | text        | optional                                               |
| tags           | text[]      |                                                          |
| owner_id       | uuid        | FK → `users.id`, nullable                              |
| org_id         | uuid        | FK → `orgs.id`, nullable                               |
| collection_id  | uuid        | FK → `collections.id`, nullable                        |
| created_at     | timestamptz | default now()                                          |
| updated_at     | timestamptz | default now()                                          |

```sql
CHECK (
  (owner_id IS NOT NULL AND org_id IS NULL) OR
  (owner_id IS NULL AND org_id IS NOT NULL)
)
```

Every Mix Masters Classics cocktail has `org_id = MIX_MASTERS_CLASSICS_ORG_ID`, `owner_id = NULL`, and is only ever written by the seeder.

---

### `cocktail_ingredients`
| Field         | Type    | Notes                                    |
|---------------|---------|---------------------------------------------|
| id            | uuid    | PK                                            |
| cocktail_id   | uuid    | FK → `cocktails.id`                           |
| ingredient_id | uuid    | FK → `ingredients.id`                         |
| qty           | numeric | e.g. 45                                       |
| unit          | text    | e.g. "ml", "oz", "dash", "barspoon"          |
| order_index   | int     | display order in the spec                     |
| notes         | text    | optional — e.g. "chilled", "expressed"       |

---

### `collections`
| Field       | Type        | Notes                                |
|-------------|-------------|------------------------------------------|
| id          | uuid        | PK                                        |
| name        | text        | e.g. "Summer Menu 2025"                  |
| description | text        | optional                                  |
| org_id      | uuid        | FK → `orgs.id`                            |
| created_by  | uuid        | FK → `users.id`                           |
| created_at  | timestamptz | default now()                              |

Collections belong to an org; cocktails are assigned via `cocktails.collection_id`. Mix Masters Classics may use collections to group its seeded specs (e.g. "Tiki Classics"), created by the seeder.

---

## Search Modes

| Mode       | Scope                                                       |
|------------|-----------------------------------------------------------------|
| My Specs   | `owner_id = current_user`                                        |
| Org Specs  | `org_id ∈ current_user's standard org memberships`                |
| All        | Personal + all standard orgs + the system org — Mix Masters Classics surfaces here naturally, no fallback logic required |

### Standard Filters
Name (text match), glassware, method, tag, ingredient (hierarchy-aware).

### Advanced Ingredient Search
- **Must include**: cocktail must contain every listed ingredient (or a descendant of it)
- **Can include**: cocktail may contain any of these — a preference filter, not a hard requirement

Both resolve through the same recursive-CTE + Redis-cache hierarchy path described above.
