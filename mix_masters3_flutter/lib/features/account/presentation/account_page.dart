import 'package:flutter/material.dart';

import '../../auth/data/auth_repository.dart';

class AccountPage extends StatelessWidget {
  const AccountPage({
    super.key,
    required this.authRepository,
    required this.onSignedOut,
  });

  final AuthRepository authRepository;
  final VoidCallback onSignedOut;

  @override
  Widget build(BuildContext context) {
    final email = authRepository.currentUserEmail;
    final name = authRepository.currentUserName;
    final initials = _buildInitials(name, email);
    final displayName = name.isEmpty ? 'Bar User' : name;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 28,
                  child: Text(initials),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        displayName,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        email.isEmpty ? 'No email loaded' : email,
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: const [
              ListTile(
                leading: Icon(Icons.person_outline),
                title: Text('Profile details'),
                subtitle: Text('Name, contact info, and role'),
              ),
              Divider(height: 1),
              ListTile(
                leading: Icon(Icons.lock_outline),
                title: Text('Security'),
                subtitle: Text('Password and account access'),
              ),
              Divider(height: 1),
              ListTile(
                leading: Icon(Icons.notifications_outlined),
                title: Text('Notifications'),
                subtitle: Text('Alert and reminder preferences'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Card(
          child: Column(
            children: const [
              ListTile(
                leading: Icon(Icons.business_outlined),
                title: Text('Organisation role'),
                subtitle: Text('Bartender'),
              ),
              Divider(height: 1),
              ListTile(
                leading: Icon(Icons.local_bar_outlined),
                title: Text('Cocktails created'),
                trailing: Text('0'),
              ),
              Divider(height: 1),
              ListTile(
                leading: Icon(Icons.bookmark_outline),
                title: Text('Saved specs'),
                trailing: Text('0'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        FilledButton.tonalIcon(
          onPressed: () {
            authRepository.signOut();
            onSignedOut();
          },
          icon: const Icon(Icons.logout),
          label: const Text('Log out'),
        ),
      ],
    );
  }

  String _buildInitials(String name, String email) {
    final trimmed = name.trim();
    if (trimmed.isNotEmpty) {
      final parts = trimmed.split(RegExp(r'\s+'));
      if (parts.length == 1) return parts.first.substring(0, 1).toUpperCase();
      return '${parts.first.substring(0, 1)}${parts.last.substring(0, 1)}'
          .toUpperCase();
    }

    if (email.isNotEmpty) {
      return email.substring(0, 1).toUpperCase();
    }

    return 'U';
  }
}
