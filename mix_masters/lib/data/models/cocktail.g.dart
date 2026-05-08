// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'cocktail.dart';

// **************************************************************************
// JsonSerializableGenerator
// **************************************************************************

_$CocktailImpl _$$CocktailImplFromJson(Map<String, dynamic> json) =>
    _$CocktailImpl(
      id: json['id'] as String,
      name: json['name'] as String,
      description: json['description'] as String?,
      method: json['method'] as String?,
      glassware: json['glassware'] as String?,
      ice: json['ice'] as String?,
      garnish: json['garnish'] as String?,
      prepNotes: json['prepNotes'] as String?,
      tags:
          (json['tags'] as List<dynamic>?)?.map((e) => e as String).toList() ??
              const [],
      ownerId: json['ownerId'] as String?,
      orgId: json['orgId'] as String?,
      collectionId: json['collectionId'] as String?,
      ingredients: (json['ingredients'] as List<dynamic>?)
              ?.map(
                  (e) => CocktailIngredient.fromJson(e as Map<String, dynamic>))
              .toList() ??
          const [],
    );

Map<String, dynamic> _$$CocktailImplToJson(_$CocktailImpl instance) =>
    <String, dynamic>{
      'id': instance.id,
      'name': instance.name,
      'description': instance.description,
      'method': instance.method,
      'glassware': instance.glassware,
      'ice': instance.ice,
      'garnish': instance.garnish,
      'prepNotes': instance.prepNotes,
      'tags': instance.tags,
      'ownerId': instance.ownerId,
      'orgId': instance.orgId,
      'collectionId': instance.collectionId,
      'ingredients': instance.ingredients,
    };
