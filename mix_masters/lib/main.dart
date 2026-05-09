import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mix_masters/data/services/hive_service.dart';
import 'data/services/pocketbase_service.dart';
import 'core/router/app_router.dart';
import 'core/theme/mix_masters_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await PocketBaseService().init();
  await HiveService().init();
  runApp(const ProviderScope(child: App()));
}

class App extends ConsumerWidget {
  const App({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final router = ref.watch(routerProvider);
    return MaterialApp.router(
      title: 'MixMasters',
      theme: MixMastersTheme.dark(),
      darkTheme: MixMastersTheme.dark(),
      themeMode: ThemeMode.dark,
      routerConfig: router,
    );
  }
}