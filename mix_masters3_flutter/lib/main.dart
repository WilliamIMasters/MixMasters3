import 'package:flutter/material.dart';
import 'package:pocketbase/pocketbase.dart';

void main() {
  runApp(const MainApp());
}

class MainApp extends StatefulWidget {
  const MainApp({super.key});

  @override
  State<MainApp> createState() => _MainAppState();
}

class _MainAppState extends State<MainApp> {
  final _authRepository = AuthRepository(
    baseUrl: 'http://127.0.0.1:8090',
    authCollection: 'users',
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
          ? HomePage(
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

class AuthRepository {
  AuthRepository({
    required this.baseUrl,
    required this.authCollection,
  }) : _pb = PocketBase(baseUrl);

  final String baseUrl;
  final String authCollection;
  final PocketBase _pb;

  bool get isLoggedIn => _pb.authStore.isValid;

  String get currentUserEmail {
    final record = _pb.authStore.record;
    if (record == null) return '';
    return record.getStringValue('email');
  }

  Future<void> signIn({
    required String email,
    required String password,
  }) async {
    await _pb.collection(authCollection).authWithPassword(email, password);
  }

  Future<void> signUp({
    required String name,
    required String email,
    required String password,
    required String passwordConfirm,
  }) async {
    await _pb.collection(authCollection).create(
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

class AuthPage extends StatefulWidget {
  const AuthPage({
    super.key,
    required this.authRepository,
    required this.onSignedIn,
  });

  final AuthRepository authRepository;
  final VoidCallback onSignedIn;

  @override
  State<AuthPage> createState() => _AuthPageState();
}

class _AuthPageState extends State<AuthPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  final _confirmPasswordController = TextEditingController();

  bool _isSignUpMode = false;
  bool _isSubmitting = false;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    _passwordController.dispose();
    _confirmPasswordController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final form = _formKey.currentState;
    if (form == null || !form.validate()) return;

    setState(() {
      _isSubmitting = true;
    });

    try {
      if (_isSignUpMode) {
        await widget.authRepository.signUp(
          name: _nameController.text.trim(),
          email: _emailController.text.trim(),
          password: _passwordController.text,
          passwordConfirm: _confirmPasswordController.text,
        );
      } else {
        await widget.authRepository.signIn(
          email: _emailController.text.trim(),
          password: _passwordController.text,
        );
      }

      if (!mounted) return;
      widget.onSignedIn();
    } on ClientException catch (error) {
      if (!mounted) return;
      final response = error.response;
      final message = response is Map<String, dynamic>
          ? response['message']?.toString() ?? error.toString()
          : error.toString();
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(message)),
      );
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(error.toString())),
      );
    } finally {
      if (!mounted) return;
      setState(() {
        _isSubmitting = false;
      });
    }
  }

  void _toggleMode() {
    setState(() {
      _isSignUpMode = !_isSignUpMode;
      _confirmPasswordController.clear();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 420),
              child: Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Form(
                    key: _formKey,
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Text(
                          _isSignUpMode ? 'Create account' : 'Welcome back',
                          style: Theme.of(context).textTheme.headlineSmall,
                        ),
                        const SizedBox(height: 16),
                        if (_isSignUpMode) ...[
                          TextFormField(
                            controller: _nameController,
                            textInputAction: TextInputAction.next,
                            decoration: const InputDecoration(
                              labelText: 'Display name',
                            ),
                            validator: (value) {
                              if (!_isSignUpMode) return null;
                              if (value == null || value.trim().isEmpty) {
                                return 'Enter your display name';
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 12),
                        ],
                        TextFormField(
                          controller: _emailController,
                          keyboardType: TextInputType.emailAddress,
                          textInputAction: TextInputAction.next,
                          decoration: const InputDecoration(labelText: 'Email'),
                          validator: (value) {
                            if (value == null || value.trim().isEmpty) {
                              return 'Enter your email';
                            }
                            if (!value.contains('@')) {
                              return 'Enter a valid email address';
                            }
                            return null;
                          },
                        ),
                        const SizedBox(height: 12),
                        TextFormField(
                          controller: _passwordController,
                          obscureText: true,
                          textInputAction: _isSignUpMode
                              ? TextInputAction.next
                              : TextInputAction.done,
                          decoration:
                              const InputDecoration(labelText: 'Password'),
                          validator: (value) {
                            if (value == null || value.isEmpty) {
                              return 'Enter your password';
                            }
                            if (_isSignUpMode && value.length < 8) {
                              return 'Use at least 8 characters';
                            }
                            return null;
                          },
                          onFieldSubmitted: (_) {
                            if (!_isSignUpMode && !_isSubmitting) {
                              _submit();
                            }
                          },
                        ),
                        if (_isSignUpMode) ...[
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _confirmPasswordController,
                            obscureText: true,
                            textInputAction: TextInputAction.done,
                            decoration: const InputDecoration(
                              labelText: 'Confirm password',
                            ),
                            validator: (value) {
                              if (!_isSignUpMode) return null;
                              if (value == null || value.isEmpty) {
                                return 'Confirm your password';
                              }
                              if (value != _passwordController.text) {
                                return 'Passwords do not match';
                              }
                              return null;
                            },
                            onFieldSubmitted: (_) {
                              if (!_isSubmitting) {
                                _submit();
                              }
                            },
                          ),
                        ],
                        const SizedBox(height: 20),
                        FilledButton(
                          onPressed: _isSubmitting ? null : _submit,
                          child: _isSubmitting
                              ? const SizedBox(
                                  width: 18,
                                  height: 18,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                )
                              : Text(_isSignUpMode ? 'Sign up' : 'Log in'),
                        ),
                        const SizedBox(height: 10),
                        TextButton(
                          onPressed: _isSubmitting ? null : _toggleMode,
                          child: Text(
                            _isSignUpMode
                                ? 'Already have an account? Log in'
                                : 'Need an account? Sign up',
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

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
