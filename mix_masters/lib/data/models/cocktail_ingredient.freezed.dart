// coverage:ignore-file
// GENERATED CODE - DO NOT MODIFY BY HAND
// ignore_for_file: type=lint
// ignore_for_file: unused_element, deprecated_member_use, deprecated_member_use_from_same_package, use_function_type_syntax_for_parameters, unnecessary_const, avoid_init_to_null, invalid_override_different_default_values_named, prefer_expression_function_bodies, annotate_overrides, invalid_annotation_target, unnecessary_question_mark

part of 'cocktail_ingredient.dart';

// **************************************************************************
// FreezedGenerator
// **************************************************************************

T _$identity<T>(T value) => value;

final _privateConstructorUsedError = UnsupportedError(
    'It seems like you constructed your class using `MyClass._()`. This constructor is only meant to be used by freezed and you are not supposed to need it nor use it.\nPlease check the documentation here for more information: https://github.com/rrousselGit/freezed#adding-getters-and-methods-to-our-models');

CocktailIngredient _$CocktailIngredientFromJson(Map<String, dynamic> json) {
  return _CocktailIngredient.fromJson(json);
}

/// @nodoc
mixin _$CocktailIngredient {
  String get id => throw _privateConstructorUsedError;
  String get cocktailId => throw _privateConstructorUsedError;
  @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
  Ingredient get ingredient => throw _privateConstructorUsedError;
  double? get qty => throw _privateConstructorUsedError;
  String? get unit => throw _privateConstructorUsedError;
  int get orderIndex => throw _privateConstructorUsedError;
  String? get notes => throw _privateConstructorUsedError;

  Map<String, dynamic> toJson() => throw _privateConstructorUsedError;
  @JsonKey(ignore: true)
  $CocktailIngredientCopyWith<CocktailIngredient> get copyWith =>
      throw _privateConstructorUsedError;
}

/// @nodoc
abstract class $CocktailIngredientCopyWith<$Res> {
  factory $CocktailIngredientCopyWith(
          CocktailIngredient value, $Res Function(CocktailIngredient) then) =
      _$CocktailIngredientCopyWithImpl<$Res, CocktailIngredient>;
  @useResult
  $Res call(
      {String id,
      String cocktailId,
      @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
      Ingredient ingredient,
      double? qty,
      String? unit,
      int orderIndex,
      String? notes});

  $IngredientCopyWith<$Res> get ingredient;
}

/// @nodoc
class _$CocktailIngredientCopyWithImpl<$Res, $Val extends CocktailIngredient>
    implements $CocktailIngredientCopyWith<$Res> {
  _$CocktailIngredientCopyWithImpl(this._value, this._then);

  // ignore: unused_field
  final $Val _value;
  // ignore: unused_field
  final $Res Function($Val) _then;

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? cocktailId = null,
    Object? ingredient = null,
    Object? qty = freezed,
    Object? unit = freezed,
    Object? orderIndex = null,
    Object? notes = freezed,
  }) {
    return _then(_value.copyWith(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      cocktailId: null == cocktailId
          ? _value.cocktailId
          : cocktailId // ignore: cast_nullable_to_non_nullable
              as String,
      ingredient: null == ingredient
          ? _value.ingredient
          : ingredient // ignore: cast_nullable_to_non_nullable
              as Ingredient,
      qty: freezed == qty
          ? _value.qty
          : qty // ignore: cast_nullable_to_non_nullable
              as double?,
      unit: freezed == unit
          ? _value.unit
          : unit // ignore: cast_nullable_to_non_nullable
              as String?,
      orderIndex: null == orderIndex
          ? _value.orderIndex
          : orderIndex // ignore: cast_nullable_to_non_nullable
              as int,
      notes: freezed == notes
          ? _value.notes
          : notes // ignore: cast_nullable_to_non_nullable
              as String?,
    ) as $Val);
  }

  @override
  @pragma('vm:prefer-inline')
  $IngredientCopyWith<$Res> get ingredient {
    return $IngredientCopyWith<$Res>(_value.ingredient, (value) {
      return _then(_value.copyWith(ingredient: value) as $Val);
    });
  }
}

/// @nodoc
abstract class _$$CocktailIngredientImplCopyWith<$Res>
    implements $CocktailIngredientCopyWith<$Res> {
  factory _$$CocktailIngredientImplCopyWith(_$CocktailIngredientImpl value,
          $Res Function(_$CocktailIngredientImpl) then) =
      __$$CocktailIngredientImplCopyWithImpl<$Res>;
  @override
  @useResult
  $Res call(
      {String id,
      String cocktailId,
      @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
      Ingredient ingredient,
      double? qty,
      String? unit,
      int orderIndex,
      String? notes});

  @override
  $IngredientCopyWith<$Res> get ingredient;
}

/// @nodoc
class __$$CocktailIngredientImplCopyWithImpl<$Res>
    extends _$CocktailIngredientCopyWithImpl<$Res, _$CocktailIngredientImpl>
    implements _$$CocktailIngredientImplCopyWith<$Res> {
  __$$CocktailIngredientImplCopyWithImpl(_$CocktailIngredientImpl _value,
      $Res Function(_$CocktailIngredientImpl) _then)
      : super(_value, _then);

  @pragma('vm:prefer-inline')
  @override
  $Res call({
    Object? id = null,
    Object? cocktailId = null,
    Object? ingredient = null,
    Object? qty = freezed,
    Object? unit = freezed,
    Object? orderIndex = null,
    Object? notes = freezed,
  }) {
    return _then(_$CocktailIngredientImpl(
      id: null == id
          ? _value.id
          : id // ignore: cast_nullable_to_non_nullable
              as String,
      cocktailId: null == cocktailId
          ? _value.cocktailId
          : cocktailId // ignore: cast_nullable_to_non_nullable
              as String,
      ingredient: null == ingredient
          ? _value.ingredient
          : ingredient // ignore: cast_nullable_to_non_nullable
              as Ingredient,
      qty: freezed == qty
          ? _value.qty
          : qty // ignore: cast_nullable_to_non_nullable
              as double?,
      unit: freezed == unit
          ? _value.unit
          : unit // ignore: cast_nullable_to_non_nullable
              as String?,
      orderIndex: null == orderIndex
          ? _value.orderIndex
          : orderIndex // ignore: cast_nullable_to_non_nullable
              as int,
      notes: freezed == notes
          ? _value.notes
          : notes // ignore: cast_nullable_to_non_nullable
              as String?,
    ));
  }
}

/// @nodoc
@JsonSerializable()
class _$CocktailIngredientImpl implements _CocktailIngredient {
  const _$CocktailIngredientImpl(
      {required this.id,
      required this.cocktailId,
      @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
      required this.ingredient,
      this.qty,
      this.unit,
      required this.orderIndex,
      this.notes});

  factory _$CocktailIngredientImpl.fromJson(Map<String, dynamic> json) =>
      _$$CocktailIngredientImplFromJson(json);

  @override
  final String id;
  @override
  final String cocktailId;
  @override
  @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
  final Ingredient ingredient;
  @override
  final double? qty;
  @override
  final String? unit;
  @override
  final int orderIndex;
  @override
  final String? notes;

  @override
  String toString() {
    return 'CocktailIngredient(id: $id, cocktailId: $cocktailId, ingredient: $ingredient, qty: $qty, unit: $unit, orderIndex: $orderIndex, notes: $notes)';
  }

  @override
  bool operator ==(Object other) {
    return identical(this, other) ||
        (other.runtimeType == runtimeType &&
            other is _$CocktailIngredientImpl &&
            (identical(other.id, id) || other.id == id) &&
            (identical(other.cocktailId, cocktailId) ||
                other.cocktailId == cocktailId) &&
            (identical(other.ingredient, ingredient) ||
                other.ingredient == ingredient) &&
            (identical(other.qty, qty) || other.qty == qty) &&
            (identical(other.unit, unit) || other.unit == unit) &&
            (identical(other.orderIndex, orderIndex) ||
                other.orderIndex == orderIndex) &&
            (identical(other.notes, notes) || other.notes == notes));
  }

  @JsonKey(ignore: true)
  @override
  int get hashCode => Object.hash(
      runtimeType, id, cocktailId, ingredient, qty, unit, orderIndex, notes);

  @JsonKey(ignore: true)
  @override
  @pragma('vm:prefer-inline')
  _$$CocktailIngredientImplCopyWith<_$CocktailIngredientImpl> get copyWith =>
      __$$CocktailIngredientImplCopyWithImpl<_$CocktailIngredientImpl>(
          this, _$identity);

  @override
  Map<String, dynamic> toJson() {
    return _$$CocktailIngredientImplToJson(
      this,
    );
  }
}

abstract class _CocktailIngredient implements CocktailIngredient {
  const factory _CocktailIngredient(
      {required final String id,
      required final String cocktailId,
      @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
      required final Ingredient ingredient,
      final double? qty,
      final String? unit,
      required final int orderIndex,
      final String? notes}) = _$CocktailIngredientImpl;

  factory _CocktailIngredient.fromJson(Map<String, dynamic> json) =
      _$CocktailIngredientImpl.fromJson;

  @override
  String get id;
  @override
  String get cocktailId;
  @override
  @JsonKey(fromJson: _ingredientFromJson, toJson: _ingredientToJson)
  Ingredient get ingredient;
  @override
  double? get qty;
  @override
  String? get unit;
  @override
  int get orderIndex;
  @override
  String? get notes;
  @override
  @JsonKey(ignore: true)
  _$$CocktailIngredientImplCopyWith<_$CocktailIngredientImpl> get copyWith =>
      throw _privateConstructorUsedError;
}
