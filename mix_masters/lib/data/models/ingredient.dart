import 'package:freezed_annotation/freezed_annotation.dart';

part 'ingredient.freezed.dart';
part 'ingredient.g.dart';

@freezed
class Ingredient with _$Ingredient {
  const factory Ingredient({
    required String id,
    required String name,
    String? parentId,
    String? category,
    String? description,
  }) = _Ingredient;

  factory Ingredient.fromJson(Map<String, dynamic> json) =>
      _$IngredientFromJson(json);

  factory Ingredient.fromRecord(dynamic record) => Ingredient(
        id: record.id as String,
        name: record.data['name'] as String,
        parentId: record.data['parent_id'] as String?,
        category: record.data['category'] as String?,
        description: record.data['description'] as String?,
      );
}