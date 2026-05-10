import 'dart:io';
import 'package:pocketbase/pocketbase.dart';

/// Creates a [PocketBase] instance authenticated as a PocketBase admin.
///
/// Uses the superuser / admin credentials (not a regular user account) so
/// the seeder can bypass collection access rules.
Future<PocketBase> connectAdmin(String url, String email, String password) async {
  final pb = PocketBase(url);
  try {
    await pb.collection('_superusers').authWithPassword(email, password);
  } on ClientException catch (e) {
    stderr.writeln('\nAuth failed (${e.statusCode}): ${e.response}');
    exit(1);
  }
  return pb;
}

/// Reads a line from stdin, re-prompting on empty input if [required] is true.
String prompt(String label, {bool required = true}) {
  while (true) {
    stdout.write(label);
    final value = stdin.readLineSync()?.trim() ?? '';
    if (value.isNotEmpty || !required) return value;
  }
}
