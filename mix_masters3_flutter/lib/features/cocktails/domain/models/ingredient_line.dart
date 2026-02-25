class IngredientLine {
  const IngredientLine({
    required this.qty,
    required this.unit,
    required this.ingredientId,
  });

  final String qty;
  final String unit;
  final String ingredientId;

  IngredientLine copyWith({
    String? qty,
    String? unit,
    String? ingredientId,
  }) {
    return IngredientLine(
      qty: qty ?? this.qty,
      unit: unit ?? this.unit,
      ingredientId: ingredientId ?? this.ingredientId,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'qty': qty,
      'unit': unit,
      'ingredientId': ingredientId,
    };
  }

  factory IngredientLine.fromJson(Map<String, dynamic> json) {
    final ingredientId = json['ingredientId']?.toString() ?? '';
    if (ingredientId.trim().isEmpty) {
      throw ArgumentError('Ingredient line requires a non-empty ingredientId.');
    }

    return IngredientLine(
      qty: json['qty']?.toString() ?? '',
      unit: json['unit']?.toString() ?? '',
      ingredientId: ingredientId,
    );
  }
}
