import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../domain/models/ingredient.dart';

class IngredientPocketBaseRepository {
  IngredientPocketBaseRepository({
    required PocketBase pocketBase,
    this.collectionName = PocketBaseConfig.ingredientsCollection,
    this.parentFieldName = PocketBaseConfig.ingredientParentField,
  }) : _pocketBase = pocketBase;

  final PocketBase _pocketBase;
  final String collectionName;
  final String parentFieldName;

  Future<List<Ingredient>> listIngredients() async {
    final records = await _pocketBase
        .collection(collectionName)
        .getFullList(sort: 'name');
    return records.map(_toIngredient).toList(growable: false);
  }

  Future<Ingredient?> findById(String id) async {
    if (id.trim().isEmpty) return null;
    try {
      final record = await _pocketBase.collection(collectionName).getOne(id);
      return _toIngredient(record);
    } on ClientException catch (error) {
      if (error.statusCode == 404) return null;
      rethrow;
    }
  }

  Future<Ingredient?> findByName(String name) async {
    final normalizedName = name.trim();
    if (normalizedName.isEmpty) return null;

    final page = await _pocketBase
        .collection(collectionName)
        .getList(
          page: 1,
          perPage: 1,
          filter: 'name = "${_escapeFilterValue(normalizedName)}"',
        );
    if (page.items.isEmpty) return null;
    return _toIngredient(page.items.first);
  }

  Future<Ingredient> create(Ingredient ingredient) async {
    final record = await _pocketBase
        .collection(collectionName)
        .create(body: _toBody(ingredient));
    return _toIngredient(record);
  }

  Future<Ingredient> update(Ingredient ingredient) async {
    final id = ingredient.id;
    if (id == null || id.trim().isEmpty) {
      throw ArgumentError('Ingredient id is required for update.');
    }

    final record = await _pocketBase
        .collection(collectionName)
        .update(id, body: _toBody(ingredient));
    return _toIngredient(record);
  }

  Future<Ingredient> upsertByName(Ingredient ingredient) async {
    final existing = await findByName(ingredient.name);
    if (existing == null) {
      return create(ingredient);
    }
    return update(ingredient.copyWith(id: existing.id));
  }

  Map<String, dynamic> _toBody(Ingredient ingredient) {
    return {
      'name': ingredient.name,
      parentFieldName: ingredient.parentIngredientId,
    };
  }

  Ingredient _toIngredient(RecordModel record) {
    return Ingredient(
      id: record.id,
      name: record.getStringValue('name'),
      parentIngredientId: _normalizeNullable(record.data[parentFieldName]),
    );
  }

  String? _normalizeNullable(dynamic value) {
    final text = value?.toString();
    if (text == null || text.trim().isEmpty) return null;
    return text;
  }

  String _escapeFilterValue(String value) {
    return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
  }
}
