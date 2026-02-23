import 'package:flutter/material.dart';

import '../core/config/pocketbase_config.dart';
import '../features/auth/data/auth_repository.dart';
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

  bool _isLoggedIn = false;

  @override
  void initState() {
    super.initState();
    _isLoggedIn = _authRepository.isLoggedIn;
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Mix Masters 3',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: Colors.teal),
        useMaterial3: true,
      ),
      home: _isLoggedIn
          ? MainShell(
              authRepository: _authRepository,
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
