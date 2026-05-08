import 'package:hive_flutter/hive_flutter.dart';
import '../models/ingredient_cache.dart';

class HiveService {
  static final HiveService _instance = HiveService._internal();
  factory HiveService() => _instance;
  HiveService._internal();

  late final Box<IngredientCache> ingredientBox;

  Future<void> init() async {
    await Hive.initFlutter();
    Hive.registerAdapter(IngredientCacheAdapter());
    ingredientBox = await Hive.openBox<IngredientCache>('ingredients');
  }
}