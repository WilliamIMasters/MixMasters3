import 'package:freezed_annotation/freezed_annotation.dart';
import 'ingredient.dart';

part 'cocktail_ingredient.freezed.dart';
part 'cocktail_ingredient.g.dart';

Ingredient _ingredientFromJson(Map<String, dynamic> json) =>
    Ingredient.fromJson(json);

Map<String, dynamic> _ingredientToJson(Ingredient ingredient) =>
    ingredient.toJson();

@freezed
class CocktailIngredient with _$CocktailIngredient {
  const factory CocktailIngredient({
    required String id,
    required String cocktailId,
    @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
    required Ingredient ingredient,
    double? qty,
    String? unit,
    required int orderIndex,
  }) = _CocktailIngredient;

  factory CocktailIngredient.fromJson(Map<String, dynamic> json) =>
      _$CocktailIngredientFromJson(json);

  factory CocktailIngredient.fromRecord(dynamic record, Ingredient ingredient) =>
      CocktailIngredient(
        id: record.id as String,
        cocktailId: record.data['cocktail_id'] as String,
        ingredient: ingredient,
        qty: (record.data['qty'] as num?)?.toDouble(),
        unit: record.data['unit'] as String?,
        orderIndex: record.data['order_index'] as int,
      );
}