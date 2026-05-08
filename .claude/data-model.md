# Data Model

Full schema for all PocketBase collections.

---

## Collections

### `users` (built-in PocketBase auth)
| Field        | Type   | Notes                        |
|--------------|--------|------------------------------|
| id           | string | PocketBase auto ID           |
| email        | string | unique                       |
| username     | string | display name                 |
| avatar       | file   | optional profile image       |

---

### `ingredients`
| Field       | Type      | Notes                                          |
|-------------|-----------|------------------------------------------------|
| id          | string    | PocketBase auto ID                             |
| name        | string    | e.g. "Jack Daniel's", "Bourbon", "Whiskey"     |
| parent_id   | relation  | optional → `ingredients` (self-reference)      |
| category    | string    | e.g. "Spirit", "Liqueur", "Juice", "Syrup"     |
| description | string    | optional                                       |

**Hierarchy example:**
```
Spirit
 └── Whiskey
      └── Bourbon
           └── Jack Daniel's
      └── Scotch
           └── Johnnie Walker Black
```

Admin-managed only. Users and orgs cannot add ingredients.

**Hierarchy resolution rule:** When a search specifies an ingredient, match that ingredient AND all of its descendants (recursive). Implement this in the search repository using a pre-loaded local cache of the full ingredient tree.

---

### `cocktails`
| Field       | Type     | Notes                                               |
|-------------|----------|-----------------------------------------------------|
| id          | string   | PocketBase auto ID                                  |
| name        | string   | required                                            |
| description | string   | optional                                            |
| method      | string   | e.g. "Stirred", "Shaken", "Built", "Blended"       |
| glassware   | string   | e.g. "Coupe", "Rocks", "Highball"                  |
| ice         | string   | e.g. "Cubed", "Crushed", "None"                    |
| garnish     | string   | optional free text                                  |
| prep_notes  | string   | optional free text                                  |
| tags        | json     | string array                                        |
| owner_id    | relation | → `users` (null if org-owned)                      |
| org_id      | relation | → `orgs` (null if user-owned personal spec)        |
| collection_id | relation | → `collections` (optional; assigns to a menu)   |
| created     | datetime | auto                                                |
| updated     | datetime | auto                                                |

A cocktail is either **user-owned** (`owner_id` set, `org_id` null) or **org-owned** (`org_id` set, `owner_id` null).

---

### `cocktail_ingredients`
| Field         | Type     | Notes                                    |
|---------------|----------|------------------------------------------|
| id            | string   | PocketBase auto ID                       |
| cocktail_id   | relation | → `cocktails`                            |
| ingredient_id | relation | → `ingredients`                          |
| qty           | number   | e.g. 45                                  |
| unit          | string   | e.g. "ml", "oz", "dash", "barspoon"      |
| order_index   | number   | display order in the spec                |
| notes         | string   | optional — e.g. "chilled", "expressed"  |

---

### `orgs`
| Field       | Type   | Notes                          |
|-------------|--------|--------------------------------|
| id          | string | PocketBase auto ID             |
| name        | string | required                       |
| description | string | optional                       |
| created_by  | relation | → `users`                   |
| invite_code | string | short code for joining the org |
| created     | datetime | auto                         |

---

### `org_members`
| Field   | Type     | Notes                                              |
|---------|----------|----------------------------------------------------|
| id      | string   | PocketBase auto ID                                 |
| org_id  | relation | → `orgs`                                           |
| user_id | relation | → `users`                                          |
| role    | string   | enum: `bartender` \| `supervisor` \| `manager`      |
| joined  | datetime | auto                                               |

Unique constraint: `(org_id, user_id)`.

**Role permissions:**
| Action                          | bartender | supervisor | manager |
|---------------------------------|-----------|------------|---------|
| View org cocktails              | ✅        | ✅         | ✅      |
| Create / edit / delete cocktails| ❌        | ✅         | ✅      |
| Manage members & roles          | ❌        | ❌         | ✅      |
| Add / remove users from org     | ❌        | ❌         | ✅      |

---

### `collections`
| Field       | Type     | Notes                               |
|-------------|----------|-------------------------------------|
| id          | string   | PocketBase auto ID                  |
| name        | string   | e.g. "Summer Menu 2025"             |
| description | string   | optional                            |
| org_id      | relation | → `orgs`                            |
| created_by  | relation | → `users`                           |
| created     | datetime | auto                                |

Collections (menus) belong to an org. Cocktails are assigned to a collection via `cocktail.collection_id`.

---

## Search Modes

| Mode       | Scope                                           |
|------------|-------------------------------------------------|
| My Specs   | Cocktails where `owner_id = current user`       |
| Org Specs  | Cocktails where `org_id` ∈ user's org IDs       |
| All        | All cocktails (personal + all orgs + global)    |

### Standard Search Filters
- By **name** (text match)
- By **glassware**
- By **method**
- By **tag**
- By **ingredient** (with hierarchy resolution)

### Advanced Ingredient Search
Two lists of ingredients:
- **Must include**: all listed ingredients (and their ancestors' descendants) must be present in the cocktail
- **Can include**: the cocktail may contain any of these (acts as a preference/filter, not a hard requirement)

Hierarchy resolution is always applied — searching for "Whiskey" returns cocktails containing Scotch, Bourbon, Jack Daniel's, etc.
