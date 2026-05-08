# PocketBase Rules & Patterns

## Access Rules Summary

PocketBase uses a rule DSL to restrict list/view/create/update/delete per collection.

### `cocktails`

```
# List / View
@request.auth.id != "" && (
  owner_id = @request.auth.id ||
  org_id.org_members_via_org_id.user_id ?= @request.auth.id
)

# Create
@request.auth.id != "" && (
  # Personal cocktail — anyone can create their own
  (@request.data.owner_id = @request.auth.id && @request.data.org_id = "") ||
  # Org cocktail — must be supervisor or manager
  (
    @request.data.org_id != "" &&
    @request.data.org_id.org_members_via_org_id.user_id ?= @request.auth.id &&
    @request.data.org_id.org_members_via_org_id.role ?~ "supervisor|manager"
  )
)

# Update / Delete — same logic as Create (must be owner or supervisor+)
```

### `org_members`

```
# List / View — must be a member of the org
org_id.org_members_via_org_id.user_id ?= @request.auth.id

# Create (invite/add) — must be manager of that org
org_id.org_members_via_org_id.user_id ?= @request.auth.id &&
org_id.org_members_via_org_id.role ?= "manager"

# Update (change role) — manager only
# Delete (remove member) — manager only
```

### `collections`

```
# List / View — org member
org_id.org_members_via_org_id.user_id ?= @request.auth.id

# Create / Update / Delete — supervisor or manager
org_id.org_members_via_org_id.user_id ?= @request.auth.id &&
org_id.org_members_via_org_id.role ?~ "supervisor|manager"
```

### `ingredients`

```
# List / View — any authenticated user
@request.auth.id != ""

# Create / Update / Delete — admin only (managed via PocketBase admin UI)
@request.auth.isAdmin = true
```

---

## SDK Usage Pattern

Always initialise PocketBase once via `PocketBaseService` and inject via Riverpod:

```dart
// data/services/pocketbase_service.dart
final pb = PocketBase('https://your-pb-instance.com');

@riverpod
PocketBase pocketBaseClient(PocketBaseClientRef ref) => pb;
```

Repositories receive the client via ref:

```dart
@riverpod
CocktailRepository cocktailRepository(CocktailRepositoryRef ref) {
  return CocktailRepository(ref.watch(pocketBaseClientProvider));
}
```

---

## Ingredient Hierarchy Resolution

The `ingredients` collection uses a self-referencing `parent_id`. To resolve all descendants for a given ingredient ID:

1. On app start, load the full ingredient list into Isar
2. Build an in-memory adjacency map: `Map<String, List<String>> childrenOf`
3. For a search term, walk the tree downward (BFS/DFS) to collect all descendant IDs
4. Pass the collected IDs as a PocketBase filter: `ingredient_id ?= "id1,id2,id3"`

This logic lives exclusively in `IngredientsRepository.resolveDescendants(String ingredientId)`.

---

## Pagination

All list endpoints must be paginated. Use PocketBase's built-in pagination:

```dart
final result = await pb.collection('cocktails').getList(
  page: page,
  perPage: 20,
  filter: filter,
  sort: '-created',
);
```

Never call `getFullList()` on unbounded collections.
