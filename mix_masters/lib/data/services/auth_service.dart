import 'package:pocketbase/pocketbase.dart';
import 'pocketbase_service.dart';

class AuthService {
  final PocketBase _pb = PocketBaseService().pb;

  RecordModel? get currentUser => _pb.authStore.record;
  bool get isLoggedIn => _pb.authStore.isValid;

  Stream<RecordModel?> get authStateChanges =>
      _pb.authStore.onChange.map((_) => _pb.authStore.record);

  Future<RecordModel> register({
    required String email,
    required String password,
    required String username,
  }) async {
    return await _pb.collection('users').create(body: {
      'email': email,
      'password': password,
      'passwordConfirm': password,
      'name': username,
    });
  }

  Future<RecordAuth> login({
    required String email,
    required String password,
  }) async {
    return await _pb
        .collection('users')
        .authWithPassword(email, password);
  }

  Future<void> logout() async {
    _pb.authStore.clear();
  }
}