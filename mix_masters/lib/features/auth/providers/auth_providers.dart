import 'package:riverpod_annotation/riverpod_annotation.dart';
import '../../../data/repositories/auth_repository.dart';
import '../../../data/services/auth_service.dart';

part 'auth_providers.g.dart';

@riverpod
AuthService authService(AuthServiceRef ref) => AuthService();

@riverpod
AuthRepository authRepository(AuthRepositoryRef ref) =>
    AuthRepository(ref.watch(authServiceProvider));

// Tracks whether the user is currently authenticated
@riverpod
class AuthNotifier extends _$AuthNotifier {
  @override
  bool build() => ref.read(authRepositoryProvider).isLoggedIn;

  Future<({bool success, String? error})> login({
    required String email,
    required String password,
  }) async {
    final result = await ref
        .read(authRepositoryProvider)
        .login(email: email, password: password);
    if (result.success) state = true;
    return (success: result.success, error: result.failure?.message);
  }

  Future<({bool success, String? error})> register({
    required String email,
    required String password,
    required String username,
  }) async {
    final result = await ref.read(authRepositoryProvider).register(
          email: email,
          password: password,
          username: username,
        );
    if (result.success) state = true;
    return (success: result.success, error: result.failure?.message);
  }

  Future<void> logout() async {
    await ref.read(authRepositoryProvider).logout();
    state = false;
  }
}