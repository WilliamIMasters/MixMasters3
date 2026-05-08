---
name: flutter-conventions
description: Flutter and Riverpod patterns specific to this project. Apply when creating new features, screens, providers, or repositories.
---

# Flutter Conventions for Cocktail Spec App

## File Naming
- Files: `snake_case.dart`
- Classes: `PascalCase`
- Providers: `camelCaseProvider` (generated automatically by `@riverpod`)

## Creating a New Feature

Structure every new feature as:
```
features/<feature_name>/
├── screens/
│   └── <feature>_screen.dart
├── widgets/
│   └── <component>_widget.dart
├── providers/
│   └── <feature>_provider.dart
└── <feature>.dart   # barrel export (optional)
```

## Riverpod Provider Template

```dart
// Always use @riverpod annotation
@riverpod
class CocktailFormNotifier extends _$CocktailFormNotifier {
  @override
  CocktailFormState build() => const CocktailFormState();

  Future<void> submit() async {
    state = state.copyWith(isLoading: true);
    final repo = ref.read(cocktailRepositoryProvider);
    // ...
  }
}
```

## AsyncValue Handling in UI

Always handle all three states:
```dart
ref.watch(cocktailsProvider).when(
  data: (cocktails) => CocktailList(cocktails: cocktails),
  loading: () => const CircularProgressIndicator(),
  error: (e, _) => ErrorWidget(message: e.toString()),
);
```

## Repository Template

```dart
class CocktailRepository {
  CocktailRepository(this._pb);
  final PocketBase _pb;

  Future<List<Cocktail>> fetchForUser(String userId) async {
    try {
      final records = await _pb.collection('cocktails').getList(
        filter: 'owner_id = "$userId"',
        page: 1,
        perPage: 20,
      );
      return records.items.map(Cocktail.fromRecord).toList();
    } on ClientException catch (e) {
      throw RepositoryException(e.statusCode, e.response);
    }
  }
}
```

## Model Template (Freezed)

```dart
@freezed
class Cocktail with _$Cocktail {
  const factory Cocktail({
    required String id,
    required String name,
    required String method,
    required String glassware,
    required String ice,
    String? garnish,
    String? prepNotes,
    String? description,
    @Default([]) List<String> tags,
    @Default([]) List<CocktailIngredient> ingredients,
    String? orgId,
    String? ownerId,
    String? collectionId,
  }) = _Cocktail;

  factory Cocktail.fromRecord(RecordModel record) => Cocktail(
    id: record.id,
    name: record.getStringValue('name'),
    // ...
  );
}
```
