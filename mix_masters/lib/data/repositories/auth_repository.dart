import 'package:logger/logger.dart';
import 'package:pocketbase/pocketbase.dart';
import '../services/auth_service.dart';

final _log = Logger();

class AuthFailure {
  final String message;
  const AuthFailure(this.message);
}

class AuthRepository {
  final AuthService _authService;
  AuthRepository(this._authService);

  bool get isLoggedIn => _authService.isLoggedIn;

  Future<({bool success, AuthFailure? failure})> register({
    required String email,
    required String password,
    required String username,
  }) async {
    try {
      await _authService.register(
        email: email,
        password: password,
        username: username,
      );
      // Auto-login after registration
      await _authService.login(email: email, password: password);
      return (success: true, failure: null);
    } on ClientException catch (e) {
      _log.e('Registration failed', error: e);
      final message = _parseClientException(e);
      return (success: false, failure: AuthFailure(message));
    } catch (e) {
      _log.e('Unexpected registration error', error: e);
      return (success: false, failure: const AuthFailure('Something went wrong. Please try again.'));
    }
  }

  Future<({bool success, AuthFailure? failure})> login({
    required String email,
    required String password,
  }) async {
    try {
      await _authService.login(email: email, password: password);
      return (success: true, failure: null);
    } on ClientException catch (e) {
      _log.e('Login failed', error: e);
      return (success: false, failure: const AuthFailure('Invalid email or password.'));
    } catch (e) {
      _log.e('Unexpected login error', error: e);
      return (success: false, failure: const AuthFailure('Something went wrong. Please try again.'));
    }
  }

  Future<void> logout() => _authService.logout();

  String _parseClientException(ClientException e) {
    // PocketBase returns field-level validation errors — flatten them
    final data = e.response['data'] as Map<String, dynamic>?;
    if (data == null || data.isEmpty) return e.response['message'] ?? 'An error occurred.';
    return data.values
        .map((v) => (v as Map<String, dynamic>)['message'] ?? '')
        .where((m) => m.isNotEmpty)
        .join('. ');
  }
}