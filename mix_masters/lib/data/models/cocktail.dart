import 'package:freezed_annotation/freezed_annotation.dart';
import 'cocktail_ingredient.dart';

part 'cocktail.freezed.dart';
part 'cocktail.g.dart';

@freezed
class Cocktail with _$Cocktail {
  const factory Cocktail({
    required String id,
    required String name,
    String? description,
    String? method,
    String? glassware,
    String? ice,
    String? garnish,
    String? prepNotes,
    @Default([]) List<String> tags,
    String? ownerId,
    //String? orgId,
    //String? collectionId,
    @Default([]) List<CocktailIngredient> ingredients,
  }) = _Cocktail;

  factory Cocktail.fromJson(Map<String, dynamic> json) =>
      _$CocktailFromJson(json);

  factory Cocktail.fromRecord(
    dynamic record, {
    List<CocktailIngredient> ingredients = const [],
  }) =>
      Cocktail(
        id: record.id as String,
        name: record.data['name'] as String,
        description: record.data['description'] as String?,
        method: record.data['method'] as String?,
        glassware: record.data['glassware'] as String?,
        ice: record.data['ice'] as String?,
        garnish: record.data['garnish'] as String?,
        prepNotes: record.data['prep_notes'] as String?,
        tags: (record.data['tags'] as List<dynamic>?)
                ?.map((e) => e as String)
                .toList() ??
            [],
        ownerId: record.data['owner_id'] as String?,
        //orgId: record.data['org_id'] as String?,
        //collectionId: record.data['collection_id'] as String?,
        ingredients: ingredients,
      );
}