import 'cocktail_tags.dart';
import 'ingredient_line.dart';

class Cocktail {
  static const int freeTierPhotoLimit = 1;
  static const int defaultPaidTierPhotoLimit = 10;

  Cocktail({
    required this.name,
    required this.lastEdited,
    this.id,
    this.ownerId,
    this.description,
    this.method,
    this.glassware,
    this.ice,
    this.garnish,
    this.prepNotes,
    List<IngredientLine>? ingredientLines,
    List<String>? tags,
    List<String>? photos,
  }) : ingredientLines = List.unmodifiable(ingredientLines ?? const []),
       tags = List.unmodifiable(_sanitizeTags(tags ?? const [])),
       photos = List.unmodifiable(photos ?? const []) {
    if (name.trim().isEmpty) {
      throw ArgumentError('Cocktail name is required.');
    }
  }

  final String? id;
  final String? ownerId;
  final String name;
  final String? description;
  final String? method;
  final String? glassware;
  final String? ice;
  final String? garnish;
  final String? prepNotes;
  final List<IngredientLine> ingredientLines;
  final List<String> tags;
  final List<String> photos;
  final DateTime lastEdited;

  Cocktail copyWith({
    String? id,
    String? ownerId,
    String? name,
    String? description,
    String? method,
    String? glassware,
    String? ice,
    String? garnish,
    String? prepNotes,
    List<IngredientLine>? ingredientLines,
    List<String>? tags,
    List<String>? photos,
    DateTime? lastEdited,
  }) {
    return Cocktail(
      id: id ?? this.id,
      ownerId: ownerId ?? this.ownerId,
      name: name ?? this.name,
      description: description ?? this.description,
      method: method ?? this.method,
      glassware: glassware ?? this.glassware,
      ice: ice ?? this.ice,
      garnish: garnish ?? this.garnish,
      prepNotes: prepNotes ?? this.prepNotes,
      ingredientLines: ingredientLines ?? this.ingredientLines,
      tags: tags ?? this.tags,
      photos: photos ?? this.photos,
      lastEdited: lastEdited ?? this.lastEdited,
    );
  }

  bool canAddPhoto({
    required bool isPaidUser,
    int paidTierPhotoLimit = defaultPaidTierPhotoLimit,
  }) {
    final limit = isPaidUser ? paidTierPhotoLimit : freeTierPhotoLimit;
    return photos.length < limit;
  }

  void validatePhotoLimit({
    required bool isPaidUser,
    int paidTierPhotoLimit = defaultPaidTierPhotoLimit,
  }) {
    final limit = isPaidUser ? paidTierPhotoLimit : freeTierPhotoLimit;
    if (photos.length > limit) {
      throw StateError(
        'Photo limit exceeded. Limit: $limit, current: ${photos.length}.',
      );
    }
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'ownerId': ownerId,
      'name': name,
      'description': description,
      'method': method,
      'glassware': glassware,
      'ice': ice,
      'garnish': garnish,
      'prepNotes': prepNotes,
      'ingredientLines': ingredientLines.map((line) => line.toJson()).toList(),
      'tags': tags,
      'photos': photos,
      'lastEdited': lastEdited.toUtc().toIso8601String(),
    };
  }

  factory Cocktail.fromJson(Map<String, dynamic> json) {
    final name = json['name']?.toString() ?? '';
    if (name.trim().isEmpty) {
      throw ArgumentError('Cocktail name is required.');
    }

    final ingredientLinesJson =
        (json['ingredientLines'] as List<dynamic>? ?? [])
            .whereType<Map<String, dynamic>>()
            .toList();

    final tags = (json['tags'] as List<dynamic>? ?? [])
        .map((tag) => tag.toString())
        .toList();

    final photos = (json['photos'] as List<dynamic>? ?? [])
        .map((photo) => photo.toString())
        .toList();

    return Cocktail(
      id: json['id']?.toString(),
      ownerId: json['ownerId']?.toString(),
      name: name,
      description: json['description']?.toString(),
      method: json['method']?.toString(),
      glassware: json['glassware']?.toString(),
      ice: json['ice']?.toString(),
      garnish: json['garnish']?.toString(),
      prepNotes: json['prepNotes']?.toString(),
      ingredientLines: ingredientLinesJson
          .map(IngredientLine.fromJson)
          .toList(growable: false),
      tags: tags,
      photos: photos,
      lastEdited: _parseDateTime(json['lastEdited']),
    );
  }

  static DateTime _parseDateTime(dynamic value) {
    final textValue = value?.toString();
    if (textValue == null || textValue.isEmpty) {
      return DateTime.now().toUtc();
    }

    final parsed = DateTime.tryParse(textValue);
    return parsed?.toUtc() ?? DateTime.now().toUtc();
  }

  static List<String> _sanitizeTags(List<String> rawTags) {
    final uniqueTags = <String>{};
    for (final tag in rawTags) {
      if (!CocktailTags.isValid(tag)) {
        throw ArgumentError('Invalid cocktail tag: $tag');
      }
      uniqueTags.add(tag);
    }
    return uniqueTags.toList(growable: false);
  }
}
