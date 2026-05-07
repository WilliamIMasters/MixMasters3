import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../../data/services/pocketbase_service.dart';

part 'account_providers.g.dart';

// Simple typed model — no Freezed needed for this lightweight use
class CurrentUserDetails {
  final String id;
  final String email;
  final String username;
  final DateTime createdAt;

  const CurrentUserDetails({
    required this.id,
    required this.email,
    required this.username,
    required this.createdAt,
  });
}

@riverpod
CurrentUserDetails? currentUser(CurrentUserRef ref) {
  final record = PocketBaseService().pb.authStore.record;
  if (record == null) return null;

  return CurrentUserDetails(
    id: record.id,
    email: record.data['email'] as String? ?? '',
    username: record.data['name'] as String? ?? '',
    createdAt: DateTime.parse(record.created),
  );
}