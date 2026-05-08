import 'package:hive/hive.dart';
import 'package:logger/logger.dart';
import '../models/ingredient.dart';
import '../models/ingredient_cache.dart';
import '../services/hive_service.dart';
import '../services/pocketbase_service.dart';

final _log = Logger();

class IngredientRepository {
  final _pb = PocketBaseService().pb;
  Box<IngredientCache> get _box => HiveService().ingredientBox;

  // Syncs PocketBase → Hive once per session
  // Skips if box already has data (persists across restarts)
  Future<void> syncIngredients() async {
    try {
      final records = await _pb.collection('ingredients').getFullList();
      await _box.clear();
      final Map<String, IngredientCache> toWrite = {};
      for (final r in records) {
        toWrite[r.id] = IngredientCache()
          ..id = r.id
          ..name = r.data['name'] as String
          ..parentId = r.data['parent_id'] as String?
          ..category = r.data['category'] as String?
          ..description = r.data['description'] as String?;
      }
      await _box.putAll(toWrite);
      _log.i('Synced ${toWrite.length} ingredients to Hive');
    } catch (e) {
      _log.e('Failed to sync ingredients', error: e);
    }
  }

  // Filters in memory — fast enough for typical ingredient list sizes
  Future<List<Ingredient>> search(String query) async {
    if (query.isEmpty) return [];
    if (_box.isEmpty) await syncIngredients();

    final lower = query.toLowerCase();
    return _box.values
        .where((c) => c.name.toLowerCase().contains(lower))
        .take(10)
        .map((c) => Ingredient(
              id: c.id,
              name: c.name,
              parentId: c.parentId,
              category: c.category,
              description: c.description,
            ))
        .toList();
  }

  Future<Ingredient?> getById(String id) async {
    if (_box.isEmpty) await syncIngredients();
    final cached = _box.get(id);
    if (cached == null) return null;
    return Ingredient(
      id: cached.id,
      name: cached.name,
      parentId: cached.parentId,
      category: cached.category,
      description: cached.description,
    );
  }
}