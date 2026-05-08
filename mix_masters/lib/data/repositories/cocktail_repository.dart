import 'package:logger/logger.dart';
import '../models/cocktail.dart';
import '../models/cocktail_ingredient.dart';
import '../services/pocketbase_service.dart';
import 'ingredient_repository.dart';

final _log = Logger();

class CocktailFailure {
  final String message;
  const CocktailFailure(this.message);
}

// Value object for passing ingredient lines into create()
class IngredientLine {
  final String ingredientId;
  final double? qty;
  final String? unit;
  final String? notes;

  const IngredientLine({
    required this.ingredientId,
    this.qty,
    this.unit,
    this.notes,
  });
}

class CocktailRepository {
  final _pb = PocketBaseService().pb;
  final _ingredientRepo = IngredientRepository();

  Future<List<Cocktail>> getPersonalCocktails({int page = 1}) async {
    final userId = _pb.authStore.record?.id;
    if (userId == null) return [];

    try {
      final result = await _pb.collection('cocktails').getList(
            page: page,
            perPage: 20,
            filter: 'owner_id = "$userId"',
            sort: '-updated',
          );
      return Future.wait(result.items.map((r) => _withIngredients(r)));
    } catch (e) {
      _log.e('Failed to fetch personal cocktails', error: e);
      rethrow;
    }
  }

  Future<Cocktail> getById(String id) async {
    try {
      final record = await _pb.collection('cocktails').getOne(id);
      return _withIngredients(record);
    } catch (e) {
      _log.e('Failed to fetch cocktail $id', error: e);
      rethrow;
    }
  }

  Future<Cocktail> create({
    required String name,
    String? description,
    String? method,
    String? glassware,
    String? ice,
    String? garnish,
    String? prepNotes,
    List<String> tags = const [],
    required List<IngredientLine> ingredientLines,
  }) async {
    final userId = _pb.authStore.record?.id;
    if (userId == null) throw const CocktailFailure('Not logged in');

    try {
      final cocktailRecord = await _pb.collection('cocktails').create(body: {
        'name': name,
        'description': description,
        'method': method,
        'glassware': glassware,
        'ice': ice,
        'garnish': garnish,
        'prep_notes': prepNotes,
        'tags': tags,
        'owner_id': userId,
      });

      for (var i = 0; i < ingredientLines.length; i++) {
        final line = ingredientLines[i];
        await _pb.collection('cocktail_ingredients').create(body: {
          'cocktail_id': cocktailRecord.id,
          'ingredient_id': line.ingredientId,
          'qty': line.qty,
          'unit': line.unit,
          'order_index': i,
          'notes': line.notes,
        });
      }

      return getById(cocktailRecord.id);
    } catch (e) {
      _log.e('Failed to create cocktail', error: e);
      rethrow;
    }
  }

  Future<Cocktail> _withIngredients(dynamic record) async {
    final ingredientRecords = await _pb
        .collection('cocktail_ingredients')
        .getFullList(
          filter: 'cocktail_id = "${record.id}"',
          sort: 'order_index',
        );

    final ingredients = await Future.wait(
      ingredientRecords.map((ir) async {
        final ingredient = await _ingredientRepo
            .getById(ir.data['ingredient_id'] as String);
        if (ingredient == null) return null;
        return CocktailIngredient.fromRecord(ir, ingredient);
      }),
    );

    return Cocktail.fromRecord(
      record,
      ingredients: ingredients.whereType<CocktailIngredient>().toList(),
    );
  }
}