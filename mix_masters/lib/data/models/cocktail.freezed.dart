// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'cocktail.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

Cocktail _$CocktailFromJson(Map<String, dynamic> json) {
  return _Cocktail.fromJson(json);
}

/// @nodoc
mixin _$Cocktail {
  String get id => throw _privateConstructorUsedError;
  String get name => throw _privateConstructorUsedError;
  String? get description => throw _privateConstructorUsedError;
  String? get method => throw _privateConstructorUsedError;
  String? get glassware => throw _privateConstructorUsedError;
  String? get ice => throw _privateConstructorUsedError;
  String? get garnish => throw _privateConstructorUsedError;
  String? get prepNotes => throw _privateConstructorUsedError;
  List<String> get tags => throw _privateConstructorUsedError;
  String? get ownerId => throw _privateConstructorUsedError;
  String? get orgId => throw _privateConstructorUsedError;
  String? get collectionId => throw _privateConstructorUsedError;
  List<CocktailIngredient> get ingredients =>
      throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $CocktailCopyWith<Cocktail> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $CocktailCopyWith<$Res> {
  factory $CocktailCopyWith(Cocktail value, $Res Function(Cocktail) then) =
      _$CocktailCopyWithImpl<$Res, Cocktail>;
  @useResult
  $Res call(
      {String id,
      String name,
      String? description,
      String? method,
      String? glassware,
      String? ice,
      String? garnish,
      String? prepNotes,
      List<String> tags,
      String? ownerId,
      String? orgId,
      String? collectionId,
      List<CocktailIngredient> ingredients});
}

/// @nodoc
class _$CocktailCopyWithImpl<$Res, $Val extends Cocktail>
    implements $CocktailCopyWith<$Res> {
  _$CocktailCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? name = null,
    Object? description = freezed,
    Object? method = freezed,
    Object? glassware = freezed,
    Object? ice = freezed,
    Object? garnish = freezed,
    Object? prepNotes = freezed,
    Object? tags = null,
    Object? ownerId = freezed,
    Object? orgId = freezed,
    Object? collectionId = freezed,
    Object? ingredients = null,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      name: null == name
          ? _value.name
          : name // ignore: cast_nullable_to_non_nullable
              as String,
      description: freezed == description
          ? _value.description
          : description // ignore: cast_nullable_to_non_nullable
              as String?,
      method: freezed == method
          ? _value.method
          : method // ignore: cast_nullable_to_non_nullable
              as String?,
      glassware: freezed == glassware
          ? _value.glassware
          : glassware // ignore: cast_nullable_to_non_nullable
              as String?,
      ice: freezed == ice
          ? _value.ice
          : ice // ignore: cast_nullable_to_non_nullable
              as String?,
      garnish: freezed == garnish
          ? _value.garnish
          : garnish // ignore: cast_nullable_to_non_nullable
              as String?,
      prepNotes: freezed == prepNotes
          ? _value.prepNotes
          : prepNotes // ignore: cast_nullable_to_non_nullable
              as String?,
      tags: null == tags
          ? _value.tags
          : tags // ignore: cast_nullable_to_non_nullable
              as List<String>,
      ownerId: freezed == ownerId
          ? _value.ownerId
          : ownerId // ignore: cast_nullable_to_non_nullable
              as String?,
      orgId: freezed == orgId
          ? _value.orgId
          : orgId // ignore: cast_nullable_to_non_nullable
              as String?,
      collectionId: freezed == collectionId
          ? _value.collectionId
          : collectionId // ignore: cast_nullable_to_non_nullable
              as String?,
      ingredients: null == ingredients
          ? _value.ingredients
          : ingredients // ignore: cast_nullable_to_non_nullable
              as List<CocktailIngredient>,
    ) as $Val);
  }
}

/// @nodoc
abstract class _$$CocktailImplCopyWith<$Res>
    implements $CocktailCopyWith<$Res> {
  factory _$$CocktailImplCopyWith(
          _$CocktailImpl value, $Res Function(_$CocktailImpl) then) =
      __$$CocktailImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String name,
      String? description,
      String? method,
      String? glassware,
      String? ice,
      String? garnish,
      String? prepNotes,
      List<String> tags,
      String? ownerId,
      String? orgId,
      String? collectionId,
      List<CocktailIngredient> ingredients});
}

/// @nodoc
class __$$CocktailImplCopyWithImpl<$Res>
    extends _$CocktailCopyWithImpl<$Res, _$CocktailImpl>
    implements _$$CocktailImplCopyWith<$Res> {
  __$$CocktailImplCopyWithImpl(
      _$CocktailImpl _value, $Res Function(_$CocktailImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? name = null,
    Object? description = freezed,
    Object? method = freezed,
    Object? glassware = freezed,
    Object? ice = freezed,
    Object? garnish = freezed,
    Object? prepNotes = freezed,
    Object? tags = null,
    Object? ownerId = freezed,
    Object? orgId = freezed,
    Object? collectionId = freezed,
    Object? ingredients = null,
  }) {
    return _then(_$CocktailImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      name: null == name
          ? _value.name
          : name // ignore: cast_nullable_to_non_nullable
              as String,
      description: freezed == description
          ? _value.description
          : description // ignore: cast_nullable_to_non_nullable
              as String?,
      method: freezed == method
          ? _value.method
          : method // ignore: cast_nullable_to_non_nullable
              as String?,
      glassware: freezed == glassware
          ? _value.glassware
          : glassware // ignore: cast_nullable_to_non_nullable
              as String?,
      ice: freezed == ice
          ? _value.ice
          : ice // ignore: cast_nullable_to_non_nullable
              as String?,
      garnish: freezed == garnish
          ? _value.garnish
          : garnish // ignore: cast_nullable_to_non_nullable
              as String?,
      prepNotes: freezed == prepNotes
          ? _value.prepNotes
          : prepNotes // ignore: cast_nullable_to_non_nullable
              as String?,
      tags: null == tags
          ? _value._tags
          : tags // ignore: cast_nullable_to_non_nullable
              as List<String>,
      ownerId: freezed == ownerId
          ? _value.ownerId
          : ownerId // ignore: cast_nullable_to_non_nullable
              as String?,
      orgId: freezed == orgId
          ? _value.orgId
          : orgId // ignore: cast_nullable_to_non_nullable
              as String?,
      collectionId: freezed == collectionId
          ? _value.collectionId
          : collectionId // ignore: cast_nullable_to_non_nullable
              as String?,
      ingredients: null == ingredients
          ? _value._ingredients
          : ingredients // ignore: cast_nullable_to_non_nullable
              as List<CocktailIngredient>,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$CocktailImpl implements _Cocktail {
  const _$CocktailImpl(
      {required this.id,
      required this.name,
      this.description,
      this.method,
      this.glassware,
      this.ice,
      this.garnish,
      this.prepNotes,
      final List<String> tags = const [],
      this.ownerId,
      this.orgId,
      this.collectionId,
      final List<CocktailIngredient> ingredients = const []})
      : _tags = tags,
        _ingredients = ingredients;

  factory _$CocktailImpl.fromJson(Map<String, dynamic> json) =>
      _$$CocktailImplFromJson(json);

  @override
  final String id;
  @override
  final String name;
  @override
  final String? description;
  @override
  final String? method;
  @override
  final String? glassware;
  @override
  final String? ice;
  @override
  final String? garnish;
  @override
  final String? prepNotes;
  final List<String> _tags;
  @override
  @JsonKey()
  List<String> get tags {
    if (_tags is EqualUnmodifiableListView) return _tags;
    // ignore: implicit_dynamic_type
    return EqualUnmodifiableListView(_tags);
  }

  @override
  final String? ownerId;
  @override
  final String? orgId;
  @override
  final String? collectionId;
  final List<CocktailIngredient> _ingredients;
  @override
  @JsonKey()
  List<CocktailIngredient> get ingredients {
    if (_ingredients is EqualUnmodifiableListView) return _ingredients;
    // ignore: implicit_dynamic_type
    return EqualUnmodifiableListView(_ingredients);
  }

  @override
  String toString() {
    return 'Cocktail(id: $id, name: $name, description: $description, method: $method, glassware: $glassware, ice: $ice, garnish: $garnish, prepNotes: $prepNotes, tags: $tags, ownerId: $ownerId, orgId: $orgId, collectionId: $collectionId, ingredients: $ingredients)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$CocktailImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.name, name) || other.name == name) &&
            (identical(other.description, description) ||
                other.description == description) &&
            (identical(other.method, method) || other.method == method) &&
            (identical(other.glassware, glassware) ||
                other.glassware == glassware) &&
            (identical(other.ice, ice) || other.ice == ice) &&
            (identical(other.garnish, garnish) || other.garnish == garnish) &&
            (identical(other.prepNotes, prepNotes) ||
                other.prepNotes == prepNotes) &&
            const DeepCollectionEquality().equals(other._tags, _tags) &&
            (identical(other.ownerId, ownerId) || other.ownerId == ownerId) &&
            (identical(other.orgId, orgId) || other.orgId == orgId) &&
            (identical(other.collectionId, collectionId) ||
                other.collectionId == collectionId) &&
            const DeepCollectionEquality()
                .equals(other._ingredients, _ingredients));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hash(
      runtimeType,
      id,
      name,
      description,
      method,
      glassware,
      ice,
      garnish,
      prepNotes,
      const DeepCollectionEquality().hash(_tags),
      ownerId,
      orgId,
      collectionId,
      const DeepCollectionEquality().hash(_ingredients));

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$CocktailImplCopyWith<_$CocktailImpl> get copyWith =>
      __$$CocktailImplCopyWithImpl<_$CocktailImpl>(this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$CocktailImplToJson(
      this,
    );
  }
}

abstract class _Cocktail implements Cocktail {
  const factory _Cocktail(
      {required final String id,
      required final String name,
      final String? description,
      final String? method,
      final String? glassware,
      final String? ice,
      final String? garnish,
      final String? prepNotes,
      final List<String> tags,
      final String? ownerId,
      final String? orgId,
      final String? collectionId,
      final List<CocktailIngredient> ingredients}) = _$CocktailImpl;

  factory _Cocktail.fromJson(Map<String, dynamic> json) =
      _$CocktailImpl.fromJson;

  @override
  String get id;
  @override
  String get name;
  @override
  String? get description;
  @override
  String? get method;
  @override
  String? get glassware;
  @override
  String? get ice;
  @override
  String? get garnish;
  @override
  String? get prepNotes;
  @override
  List<String> get tags;
  @override
  String? get ownerId;
  @override
  String? get orgId;
  @override
  String? get collectionId;
  @override
  List<CocktailIngredient> get ingredients;
  @override
  @JsonKey(ignore: true)
  _$$CocktailImplCopyWith<_$CocktailImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
