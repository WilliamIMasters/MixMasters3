import 'package:hive/hive.dart';

part 'ingredient_cache.g.dart';

@HiveType(typeId: 0)
class IngredientCache extends HiveObject {
  @HiveField(0)
  late String id;

  @HiveField(1)
  late String name;

  @HiveField(2)
  String? parentId;

  @HiveField(3)
  String? category;

  @HiveField(4)
  String? description;
}