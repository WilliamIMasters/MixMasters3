class Ingredient {
  const Ingredient({
    required this.id,
    required this.name,
    this.parentIngredientId,
  });

  final String id;
  final String name;
  final String? parentIngredientId;

  Ingredient copyWith({
    String? id,
    String? name,
    String? parentIngredientId,
  }) {
    return Ingredient(
      id: id ?? this.id,
      name: name ?? this.name,
      parentIngredientId: parentIngredientId ?? this.parentIngredientId,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'parentIngredientId': parentIngredientId,
    };
  }

  factory Ingredient.fromJson(Map<String, dynamic> json) {
    final id = json['id']?.toString() ?? '';
    if (id.trim().isEmpty) {
      throw ArgumentError('Ingredient id is required.');
    }

    final name = json['name']?.toString() ?? '';
    if (name.trim().isEmpty) {
      throw ArgumentError('Ingredient name is required.');
    }

    final parentIngredientId = json['parentIngredientId']?.toString();
    return Ingredient(
      id: id,
      name: name,
      parentIngredientId:
          parentIngredientId == null || parentIngredientId.trim().isEmpty
              ? null
              : parentIngredientId,
    );
  }
}
