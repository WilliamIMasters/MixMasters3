import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../../data/models/ingredient.dart';
import '../../../data/repositories/cocktail_repository.dart';

part 'create_cocktail_notifier.g.dart';

class IngredientFormLine {
  final Ingredient ingredient;
  final String qty;
  final String unit;
  final String notes;

  const IngredientFormLine({
    required this.ingredient,
    this.qty = '',
    this.unit = 'ml',
    this.notes = '',
  });

  IngredientFormLine copyWith({
    Ingredient? ingredient,
    String? qty,
    String? unit,
    String? notes,
  }) =>
      IngredientFormLine(
        ingredient: ingredient ?? this.ingredient,
        qty: qty ?? this.qty,
        unit: unit ?? this.unit,
        notes: notes ?? this.notes,
      );
}

class CreateCocktailState {
  final List<IngredientFormLine> ingredients;
  final bool submitting;
  final String? error;
  final String? selectedMethod;
  final String? selectedGlassware;
  final String? selectedIce;

  const CreateCocktailState({
    this.ingredients = const [],
    this.submitting = false,
    this.error,
    this.selectedMethod,
    this.selectedGlassware,
    this.selectedIce,
  });

  CreateCocktailState copyWith({
    List<IngredientFormLine>? ingredients,
    bool? submitting,
    String? error,
  }) =>
      CreateCocktailState(
        ingredients: ingredients ?? this.ingredients,
        submitting: submitting ?? this.submitting,
        error: error ?? this.error,
        selectedMethod: selectedMethod,
        selectedGlassware: selectedGlassware,
        selectedIce: selectedIce,
      );
}

@riverpod
class CreateCocktailNotifier extends _$CreateCocktailNotifier {
  @override
  CreateCocktailState build() => const CreateCocktailState();

  void selectMethod(String? v) => state = CreateCocktailState(
        ingredients: state.ingredients,
        submitting: state.submitting,
        error: state.error,
        selectedMethod: v,
        selectedGlassware: state.selectedGlassware,
        selectedIce: state.selectedIce,
      );

  void selectGlassware(String? v) => state = CreateCocktailState(
        ingredients: state.ingredients,
        submitting: state.submitting,
        error: state.error,
        selectedMethod: state.selectedMethod,
        selectedGlassware: v,
        selectedIce: state.selectedIce,
      );

  void selectIce(String? v) => state = CreateCocktailState(
        ingredients: state.ingredients,
        submitting: state.submitting,
        error: state.error,
        selectedMethod: state.selectedMethod,
        selectedGlassware: state.selectedGlassware,
        selectedIce: v,
      );

  void addIngredient(Ingredient ingredient) {
    state = state.copyWith(
      ingredients: [
        ...state.ingredients,
        IngredientFormLine(ingredient: ingredient),
      ],
    );
  }

  void updateIngredientLine(int index, IngredientFormLine updated) {
    final lines = [...state.ingredients];
    lines[index] = updated;
    state = state.copyWith(ingredients: lines);
  }

  void removeIngredient(int index) {
    final lines = [...state.ingredients];
    lines.removeAt(index);
    state = state.copyWith(ingredients: lines);
  }

  void reorderIngredients(int oldIndex, int newIndex) {
    final lines = [...state.ingredients];
    if (newIndex > oldIndex) newIndex--;
    final item = lines.removeAt(oldIndex);
    lines.insert(newIndex, item);
    state = state.copyWith(ingredients: lines);
  }

  Future<bool> submit({
    required String name,
    String? description,
    String? garnish,
    String? prepNotes,
  }) async {
    state = state.copyWith(submitting: true, error: null);
    try {
      await CocktailRepository().create(
        name: name,
        description: description,
        method: state.selectedMethod,
        glassware: state.selectedGlassware,
        ice: state.selectedIce,
        garnish: garnish,
        prepNotes: prepNotes,
        ingredientLines: state.ingredients
            .map((l) => IngredientLine(
                  ingredientId: l.ingredient.id,
                  qty: double.tryParse(l.qty),
                  unit: l.unit.isEmpty ? null : l.unit,
                  notes: l.notes.isEmpty ? null : l.notes,
                ))
            .toList(),
      );
      return true;
    } catch (e) {
      state = state.copyWith(
        submitting: false,
        error: 'Failed to save. Please try again.',
      );
      return false;
    }
  }
}
