// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'ingredient_cache.dart';

// **************************************************************************
// TypeAdapterGenerator
// **************************************************************************

class IngredientCacheAdapter extends TypeAdapter<IngredientCache> {
  @override
  final int typeId = 0;

  @override
  IngredientCache read(BinaryReader reader) {
    final numOfFields = reader.readByte();
    final fields = <int, dynamic>{
      for (int i = 0; i < numOfFields; i++) reader.readByte(): reader.read(),
    };
    return IngredientCache()
      ..id = fields[0] as String
      ..name = fields[1] as String
      ..parentId = fields[2] as String?
      ..category = fields[3] as String?
      ..description = fields[4] as String?;
  }

  @override
  void write(BinaryWriter writer, IngredientCache obj) {
    writer
      ..writeByte(5)
      ..writeByte(0)
      ..write(obj.id)
      ..writeByte(1)
      ..write(obj.name)
      ..writeByte(2)
      ..write(obj.parentId)
      ..writeByte(3)
      ..write(obj.category)
      ..writeByte(4)
      ..write(obj.description);
  }

  @override
  int get hashCode => typeId.hashCode;

  @override
  bool operator ==(Object other) =>
      identical(this, other) ||
      other is IngredientCacheAdapter &&
          runtimeType == other.runtimeType &&
          typeId == other.typeId;
}
