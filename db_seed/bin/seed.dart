import 'dart:io';

import 'package:args/args.dart';

import '../lib/client.dart';
import '../lib/seeds/ingredients.dart';

// ── Entry point ───────────────────────────────────────────────────────────────

void main(List<String> arguments) async {
  final parser = ArgParser()
    ..addOption(
      'url',
      abbr: 'u',
      defaultsTo: 'http://127.0.0.1:8090',
      help: 'PocketBase server URL.',
    )
    ..addOption(
      'email',
      abbr: 'e',
      help: 'PocketBase admin email.',
    )
    ..addOption(
      'password',
      abbr: 'p',
      help: 'PocketBase admin password.',
    )
    ..addFlag(
      'force',
      abbr: 'f',
      negatable: false,
      help: 'Delete existing records before seeding.',
    )
    ..addFlag(
      'help',
      abbr: 'h',
      negatable: false,
      help: 'Show this help message.',
    );

  late final ArgResults args;
  try {
    args = parser.parse(arguments);
  } on FormatException catch (e) {
    stderr.writeln('Error: ${e.message}\n\n${parser.usage}');
    exit(1);
  }

  if (args['help'] as bool) {
    _printHeader();
    print(parser.usage);
    exit(0);
  }

  _printHeader();

  final url = args['url'] as String;
  final email = (args['email'] as String?) ?? prompt('  Admin email:    ');
  final password =
      (args['password'] as String?) ?? prompt('  Admin password: ');
  final force = args['force'] as bool;

  print('\n  Connecting to $url...');
  final pb = await connectAdmin(url, email, password);
  print('  Authenticated as admin.\n');

  await _runMenu(pb, force: force);
}

// ── Menu ──────────────────────────────────────────────────────────────────────

Future<void> _runMenu(pb, {required bool force}) async {
  while (true) {
    _printMenu();
    final input = stdin.readLineSync()?.trim().toLowerCase() ?? '';
    switch (input) {
      case '1':
        await seedIngredients(pb, force: force);
      case 'q':
        print('\n  Bye.\n');
        exit(0);
      default:
        print('  Unknown option "$input". Try again.\n');
    }
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

void _printHeader() {
  print('');
  print('  ╔══════════════════════════════════════════╗');
  print('  ║       MixMasters  ·  DB Seeder           ║');
  print('  ╚══════════════════════════════════════════╝');
  print('');
}

void _printMenu() {
  print('  ─────────────────────────────────────────');
  print('  [1]  Seed base ingredients');
  print('  [q]  Quit');
  print('  ─────────────────────────────────────────');
  stdout.write('  Select option: ');
}
