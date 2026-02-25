import 'package:pocketbase/pocketbase.dart';

class AuthRepository {
  AuthRepository({required this.baseUrl, required this.authCollection})
    : _pb = PocketBase(baseUrl);

  final String baseUrl;
  final String authCollection;
  final PocketBase _pb;

  PocketBase get client => _pb;

  bool get isLoggedIn => _pb.authStore.isValid;

  String get currentUserId {
    final record = _pb.authStore.record;
    if (record == null) return '';
    return record.id;
  }

  String get currentUserEmail {
    final record = _pb.authStore.record;
    if (record == null) return '';
    return record.getStringValue('email');
  }

  String get currentUserName {
    final record = _pb.authStore.record;
    if (record == null) return '';
    return record.getStringValue('name');
  }

  Future<void> signIn({required String email, required String password}) async {
    await _pb.collection(authCollection).authWithPassword(email, password);
  }

  Future<void> signUp({
    required String name,
    required String email,
    required String password,
    required String passwordConfirm,
  }) async {
    await _pb
        .collection(authCollection)
        .create(
          body: {
            'name': name,
            'email': email,
            'password': password,
            'passwordConfirm': passwordConfirm,
          },
        );

    await signIn(email: email, password: password);
  }

  void signOut() {
    _pb.authStore.clear();
  }
}
