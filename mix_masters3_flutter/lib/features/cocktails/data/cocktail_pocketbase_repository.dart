import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../domain/models/cocktail.dart';
import '../domain/models/ingredient_line.dart';

class CocktailPocketBaseRepository {
  CocktailPocketBaseRepository({
    required PocketBase pocketBase,
    this.collectionName = PocketBaseConfig.cocktailsCollection,
    this.ownerFieldName = PocketBaseConfig.cocktailOwnerField,
  }) : _pocketBase = pocketBase;

  final PocketBase _pocketBase;
  final String collectionName;
  final String ownerFieldName;

  Future<List<Cocktail>> listCocktails({String? ownerId}) async {
    final records = await _pocketBase
        .collection(collectionName)
        .getFullList(
          filter: ownerId == null || ownerId.trim().isEmpty
              ? null
              : '$ownerFieldName = "${_escapeFilterValue(ownerId)}"',
          sort: '-lastEdited,-updated',
        );
    return records.map(_toCocktail).toList(growable: false);
  }

  Future<List<Cocktail>> listFeaturedCocktails({
    String? ownerId,
    int limit = 10,
  }) async {
    final ownerFilter = ownerId == null || ownerId.trim().isEmpty
        ? ''
        : '$ownerFieldName = "${_escapeFilterValue(ownerId)}" && ';

    try {
      final page = await _pocketBase
          .collection(collectionName)
          .getList(
            page: 1,
            perPage: limit,
            filter: '${ownerFilter}isFeatured = true',
            sort: '-lastEdited,-updated',
          );
      return page.items.map(_toCocktail).toList(growable: false);
    } on ClientException {
      final all = await listCocktails(ownerId: ownerId);
      return all.take(limit).toList(growable: false);
    }
  }

  Future<Cocktail?> findById(String id) async {
    if (id.trim().isEmpty) return null;
    try {
      final record = await _pocketBase.collection(collectionName).getOne(id);
      return _toCocktail(record);
    } on ClientException catch (error) {
      if (error.statusCode == 404) return null;
      rethrow;
    }
  }

  Future<Cocktail?> findByName({required String name, String? ownerId}) async {
    final normalizedName = name.trim();
    if (normalizedName.isEmpty) return null;

    final ownerFilter = ownerId == null || ownerId.trim().isEmpty
        ? ''
        : ' && $ownerFieldName = "${_escapeFilterValue(ownerId)}"';

    final page = await _pocketBase
        .collection(collectionName)
        .getList(
          page: 1,
          perPage: 1,
          filter: 'name = "${_escapeFilterValue(normalizedName)}"$ownerFilter',
        );
    if (page.items.isEmpty) return null;
    return _toCocktail(page.items.first);
  }

  Future<Cocktail> create({
    required Cocktail cocktail,
    required String ownerId,
  }) async {
    final record = await _pocketBase
        .collection(collectionName)
        .create(body: _toBody(cocktail, ownerId: ownerId));
    return _toCocktail(record);
  }

  Future<Cocktail> update({required Cocktail cocktail, String? ownerId}) async {
    final id = cocktail.id;
    if (id == null || id.trim().isEmpty) {
      throw ArgumentError('Cocktail id is required for update.');
    }

    final record = await _pocketBase
        .collection(collectionName)
        .update(id, body: _toBody(cocktail, ownerId: ownerId));
    return _toCocktail(record);
  }

  Future<Cocktail> upsertByName({
    required Cocktail cocktail,
    required String ownerId,
  }) async {
    final existing = await findByName(name: cocktail.name, ownerId: ownerId);
    if (existing == null) {
      return create(cocktail: cocktail, ownerId: ownerId);
    }
    return update(
      cocktail: cocktail.copyWith(id: existing.id),
      ownerId: ownerId,
    );
  }

  Map<String, dynamic> _toBody(Cocktail cocktail, {String? ownerId}) {
    final body = <String, dynamic>{
      'name': cocktail.name,
      'description': cocktail.description,
      'method': cocktail.method,
      'glassware': cocktail.glassware,
      'ice': cocktail.ice,
      'garnish': cocktail.garnish,
      'prepNotes': cocktail.prepNotes,
      'ingredientLines': cocktail.ingredientLines
          .map((line) => line.toJson())
          .toList(growable: false),
      'tags': cocktail.tags,
      'lastEdited': cocktail.lastEdited.toUtc().toIso8601String(),
    };
    if (ownerId != null && ownerId.trim().isNotEmpty) {
      body[ownerFieldName] = ownerId;
    }
    return body;
  }

  Cocktail _toCocktail(RecordModel record) {
    return Cocktail(
      id: record.id,
      ownerId: _normalizeNullable(record.data[ownerFieldName]),
      name: record.getStringValue('name'),
      description: _normalizeNullable(record.data['description']),
      method: _normalizeNullable(record.data['method']),
      glassware: _normalizeNullable(record.data['glassware']),
      ice: _normalizeNullable(record.data['ice']),
      garnish: _normalizeNullable(record.data['garnish']),
      prepNotes: _normalizeNullable(record.data['prepNotes']),
      ingredientLines: _parseIngredientLines(record.data['ingredientLines']),
      tags: _parseStringList(record.data['tags']),
      photos: _parseStringList(record.data['photos']),
      lastEdited: _parseDateTime(
        record.data['lastEdited'] ?? record.get<String>('updated'),
      ),
    );
  }

  List<IngredientLine> _parseIngredientLines(dynamic value) {
    if (value is! List) return const [];
    return value
        .whereType<Map<String, dynamic>>()
        .map(IngredientLine.fromJson)
        .toList(growable: false);
  }

  List<String> _parseStringList(dynamic value) {
    if (value is! List) return const [];
    return value.map((item) => item.toString()).toList(growable: false);
  }

  DateTime _parseDateTime(dynamic value) {
    final textValue = value?.toString();
    if (textValue == null || textValue.isEmpty) {
      return DateTime.now().toUtc();
    }
    final parsed = DateTime.tryParse(textValue);
    return parsed?.toUtc() ?? DateTime.now().toUtc();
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
