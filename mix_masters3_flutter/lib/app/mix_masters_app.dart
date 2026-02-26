import 'package:flutter/material.dart';

import '../core/config/app_config.dart';
import '../core/config/pocketbase_config.dart';
import '../features/auth/data/auth_repository.dart';
import '../features/cocktails/domain/recently_viewed_store.dart';
import '../features/auth/presentation/auth_page.dart';
import '../features/navigation/presentation/main_shell.dart';

class MixMastersApp extends StatefulWidget {
  const MixMastersApp({super.key});

  @override
  State<MixMastersApp> createState() => _MixMastersAppState();
}

class _MixMastersAppState extends State<MixMastersApp> {
  final _authRepository = AuthRepository(
    baseUrl: PocketBaseConfig.baseUrl,
    authCollection: PocketBaseConfig.authCollection,
  );
  final _recentlyViewedStore = RecentlyViewedStore(
    maxItems: AppConfig.recentlyViewedMaxItems,
  );

  bool _isLoggedIn = false;

  @override
  void initState() {
    super.initState();
    _isLoggedIn = _authRepository.isLoggedIn;
  }

  @override
  Widget build(BuildContext context) {
    final darkScheme = ColorScheme.fromSeed(
      seedColor: const Color(0xFF00A896),
      brightness: Brightness.dark,
    );

    return MaterialApp(
      title: 'Mix Masters 3',
      theme: ThemeData(
        colorScheme: darkScheme,
        brightness: Brightness.dark,
        scaffoldBackgroundColor: const Color(0xFF0E1116),
        useMaterial3: true,
        appBarTheme: AppBarTheme(
          backgroundColor: const Color(0xFF121821),
          foregroundColor: darkScheme.onSurface,
          centerTitle: false,
          elevation: 0,
        ),
        cardTheme: CardThemeData(
          color: const Color(0xFF161C25),
          elevation: 0,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(16),
            side: BorderSide(color: darkScheme.outline.withValues(alpha: 0.25)),
          ),
        ),
        navigationBarTheme: NavigationBarThemeData(
          backgroundColor: const Color(0xFF121821),
          indicatorColor: darkScheme.primary.withValues(alpha: 0.2),
          labelTextStyle: WidgetStateProperty.resolveWith((states) {
            final isSelected = states.contains(WidgetState.selected);
            return TextStyle(
              color: isSelected
                  ? darkScheme.primary
                  : darkScheme.onSurfaceVariant,
              fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
            );
          }),
        ),
        chipTheme: ChipThemeData(
          backgroundColor: darkScheme.primary.withValues(alpha: 0.12),
          selectedColor: darkScheme.primary.withValues(alpha: 0.26),
          side: BorderSide.none,
          labelStyle: TextStyle(color: darkScheme.onSurface),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(10),
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: const Color(0xFF161C25),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: BorderSide(
              color: darkScheme.outline.withValues(alpha: 0.4),
            ),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: BorderSide(
              color: darkScheme.outline.withValues(alpha: 0.3),
            ),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(14),
            borderSide: BorderSide(color: darkScheme.primary, width: 1.2),
          ),
        ),
      ),
      themeMode: ThemeMode.dark,
      home: _isLoggedIn
          ? MainShell(
              authRepository: _authRepository,
              recentlyViewedStore: _recentlyViewedStore,
              onSignedOut: () {
                setState(() {
                  _isLoggedIn = false;
                });
              },
            )
          : AuthPage(
              authRepository: _authRepository,
              onSignedIn: () {
                setState(() {
                  _isLoggedIn = true;
                });
              },
            ),
    );
  }
}
