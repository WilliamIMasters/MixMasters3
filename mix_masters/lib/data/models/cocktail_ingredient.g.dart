// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'cocktail_ingredient.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$CocktailIngredientImpl _$$CocktailIngredientImplFromJson(
        Map<String, dynamic> json) =>
    _$CocktailIngredientImpl(
      id: json['id'] as String,
      cocktailId: json['cocktailId'] as String,
      ingredient:
          _ingredientFromJson(json['ingredient'] as Map<String, dynamic>),
      qty: (json['qty'] as num?)?.toDouble(),
      unit: json['unit'] as String?,
      orderIndex: (json['orderIndex'] as num).toInt(),
    );

Map<String, dynamic> _$$CocktailIngredientImplToJson(
        _$CocktailIngredientImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'cocktailId': instance.cocktailId,
      'ingredient': _ingredientToJson(instance.ingredient),
      'qty': instance.qty,
      'unit': instance.unit,
      'orderIndex': instance.orderIndex,
    };
