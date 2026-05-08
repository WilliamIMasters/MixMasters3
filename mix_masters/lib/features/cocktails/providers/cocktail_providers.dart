import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../../data/models/cocktail.dart';
import '../../../data/models/ingredient.dart';
import '../../../data/repositories/cocktail_repository.dart';
import '../../../data/repositories/ingredient_repository.dart';

part 'cocktail_providers.g.dart';

@riverpod
CocktailRepository cocktailRepository(CocktailRepositoryRef ref) =>
    CocktailRepository();

@riverpod
IngredientRepository ingredientRepository(IngredientRepositoryRef ref) =>
    IngredientRepository();

@riverpod
Future<void> ingredientSync(IngredientSyncRef ref) async {
  await ref.read(ingredientRepositoryProvider).syncIngredients();
}

@riverpod
class PersonalCocktails extends _$PersonalCocktails {
  @override
  Future<List<Cocktail>> build() async {
    return ref.read(cocktailRepositoryProvider).getPersonalCocktails();
  }

  Future<void> refresh() async {
    state = const AsyncLoading();
    state = await AsyncValue.guard(
      () => ref.read(cocktailRepositoryProvider).getPersonalCocktails(),
    );
  }
}

@riverpod
Future<Cocktail> cocktailDetail(CocktailDetailRef ref, String id) async {
  return ref.read(cocktailRepositoryProvider).getById(id);
}

@riverpod
Future<List<Ingredient>> ingredientSearch(
  IngredientSearchRef ref,
  String query,
) async {
  return ref.read(ingredientRepositoryProvider).search(query);
}

@riverpod
class IngredientQuery extends _$IngredientQuery {
  @override
  String build() => '';

  void update(String q) => state = q;
  void clear() => state = '';
}