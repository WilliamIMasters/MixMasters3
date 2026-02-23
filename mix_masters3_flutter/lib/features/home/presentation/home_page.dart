import 'package:flutter/material.dart';

import '../../auth/data/auth_repository.dart';

class HomePage extends StatelessWidget {
  const HomePage({
    super.key,
    required this.authRepository,
    required this.onSignedOut,
  });

  final AuthRepository authRepository;
  final VoidCallback onSignedOut;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Mix Masters 3'),
        actions: [
          IconButton(
            onPressed: () {
              authRepository.signOut();
              onSignedOut();
            },
            icon: const Icon(Icons.logout),
            tooltip: 'Log out',
          ),
        ],
      ),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(
                'Home Page',
                style: Theme.of(context).textTheme.headlineMedium,
              ),
              const SizedBox(height: 12),
              const Text(
                'You are logged in. Cocktail specs and your personal recipes will live here soon.',
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 16),
              Text(
                authRepository.currentUserEmail.isEmpty
                    ? 'Signed in'
                    : 'Signed in as ${authRepository.currentUserEmail}',
              ),
            ],
          ),
        ),
      ),
    );
  }
}
