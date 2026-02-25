import 'dart:io';

import 'package:pocketbase/pocketbase.dart';
import 'package:pocketbase_seeder/src/seed_data.dart';

Future<void> main() async {
  final config = SeederConfig.fromEnvironment();
  _validateRequiredConfig(config);

  final pb = PocketBase(config.baseUrl);

  stdout.writeln('Connecting to ${config.baseUrl}...');
  await _signInSuperuser(pb, config);
  stdout.writeln('Authenticated as superuser.');

  final sysUserId = await _ensureSysUser(pb, config);
  stdout.writeln('Using sys user id: $sysUserId');

  final ingredientIdsByName = await _seedIngredients(pb: pb, config: config);
  stdout.writeln(
    'Seeded ${ingredientIdsByName.length} ingredients (upserted).',
  );

  final cocktailCount = await _seedCocktails(
    pb: pb,
    config: config,
    ownerUserId: sysUserId,
    ingredientIdsByName: ingredientIdsByName,
  );
  stdout.writeln('Seeded $cocktailCount cocktails (upserted).');
  stdout.writeln('Seeding complete.');
}

void _validateRequiredConfig(SeederConfig config) {
  if (config.superuserEmail.isEmpty || config.superuserPassword.isEmpty) {
    throw StateError(
      'PB_SUPERUSER_EMAIL and PB_SUPERUSER_PASSWORD are required.',
    );
  }
}

Future<void> _signInSuperuser(PocketBase pb, SeederConfig config) async {
  await pb
      .collection('_superusers')
      .authWithPassword(config.superuserEmail, config.superuserPassword);
}

Future<String> _ensureSysUser(PocketBase pb, SeederConfig config) async {
  final existing = await _findUserByEmail(pb, config);
  if (existing != null) return existing.id;

  stdout.writeln(
    'Sys user ${config.sysUserEmail} not found. Creating it now...',
  );

  final created = await pb
      .collection(config.usersCollection)
      .create(
        body: {
          'email': config.sysUserEmail,
          'password': config.sysUserPassword,
          'passwordConfirm': config.sysUserPassword,
          'name': config.sysUserName,
          'emailVisibility': true,
        },
      );

  return created.id;
}

Future<RecordModel?> _findUserByEmail(
  PocketBase pb,
  SeederConfig config,
) async {
  final result = await pb
      .collection(config.usersCollection)
      .getList(
        page: 1,
        perPage: 1,
        filter: 'email = "${_escape(config.sysUserEmail)}"',
      );
  if (result.items.isEmpty) return null;
  return result.items.first;
}

Future<Map<String, String>> _seedIngredients({
  required PocketBase pb,
  required SeederConfig config,
}) async {
  final ingredientIdsByName = <String, String>{};
  final pending = List<IngredientSeed>.from(seedIngredients);
  var progressed = true;

  while (pending.isNotEmpty && progressed) {
    progressed = false;

    for (var i = pending.length - 1; i >= 0; i--) {
      final seed = pending[i];
      final parentName = seed.parentName;

      if (parentName != null && !ingredientIdsByName.containsKey(parentName)) {
        continue;
      }

      final parentId = parentName == null
          ? null
          : ingredientIdsByName[parentName]!;
      final record = await _upsertIngredient(
        pb: pb,
        config: config,
        name: seed.name,
        parentIngredientId: parentId,
      );
      ingredientIdsByName[seed.name] = record.id;
      pending.removeAt(i);
      progressed = true;
    }
  }

  if (pending.isNotEmpty) {
    final unresolved = pending
        .map((item) => '${item.name} -> ${item.parentName}')
        .join(', ');
    throw StateError(
      'Unable to resolve ingredient parent dependencies: $unresolved',
    );
  }

  return ingredientIdsByName;
}

Future<RecordModel> _upsertIngredient({
  required PocketBase pb,
  required SeederConfig config,
  required String name,
  required String? parentIngredientId,
}) async {
  final existing = await _findByName(
    pb: pb,
    collectionName: config.ingredientsCollection,
    name: name,
  );

  final body = <String, dynamic>{
    'name': name,
    config.ingredientParentField: parentIngredientId,
  };

  if (existing == null) {
    return pb.collection(config.ingredientsCollection).create(body: body);
  }

  return pb
      .collection(config.ingredientsCollection)
      .update(existing.id, body: body);
}

Future<int> _seedCocktails({
  required PocketBase pb,
  required SeederConfig config,
  required String ownerUserId,
  required Map<String, String> ingredientIdsByName,
}) async {
  var seeded = 0;

  for (final seed in seedCocktails) {
    final ingredientLines = seed.ingredientLines
        .map((line) {
          final ingredientId = ingredientIdsByName[line.ingredientName];
          if (ingredientId == null) {
            throw StateError(
              'Missing ingredient "${line.ingredientName}" for cocktail "${seed.name}".',
            );
          }
          return {
            'qty': line.qty,
            'unit': line.unit,
            'ingredientId': ingredientId,
          };
        })
        .toList(growable: false);

    final body = <String, dynamic>{
      'name': seed.name,
      'description': seed.description,
      'method': seed.method,
      'glassware': seed.glassware,
      'ice': seed.ice,
      'garnish': seed.garnish,
      'prepNotes': seed.prepNotes,
      'ingredientLines': ingredientLines,
      'tags': seed.tags,
      'lastEdited': DateTime.now().toUtc().toIso8601String(),
      config.ownerField: ownerUserId,
    };

    final existing = await _findCocktailByNameAndOwner(
      pb: pb,
      config: config,
      name: seed.name,
      ownerId: ownerUserId,
    );

    if (existing == null) {
      await pb.collection(config.cocktailsCollection).create(body: body);
    } else {
      await pb
          .collection(config.cocktailsCollection)
          .update(existing.id, body: body);
    }

    seeded += 1;
  }

  return seeded;
}

Future<RecordModel?> _findCocktailByNameAndOwner({
  required PocketBase pb,
  required SeederConfig config,
  required String name,
  required String ownerId,
}) async {
  final filter =
      'name = "${_escape(name)}" && ${config.ownerField} = "${_escape(ownerId)}"';
  final result = await pb
      .collection(config.cocktailsCollection)
      .getList(page: 1, perPage: 1, filter: filter);
  if (result.items.isEmpty) return null;
  return result.items.first;
}

Future<RecordModel?> _findByName({
  required PocketBase pb,
  required String collectionName,
  required String name,
}) async {
  final result = await pb
      .collection(collectionName)
      .getList(page: 1, perPage: 1, filter: 'name = "${_escape(name)}"');
  if (result.items.isEmpty) return null;
  return result.items.first;
}

String _escape(String value) {
  return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
}
