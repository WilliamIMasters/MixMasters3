import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:mix_masters/features/cocktails/screens/cocktail_detail_screen.dart';
import 'package:mix_masters/features/cocktails/screens/create_cocktail_screen.dart';
import 'package:mix_masters/features/home/screens/home_shell.dart';
import '../../features/auth/screens/login_screen.dart';
import '../../features/auth/screens/register_screen.dart';
import '../../features/auth/providers/auth_providers.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final isLoggedIn = ref.watch(authNotifierProvider);

  return GoRouter(
    initialLocation: '/login',
    redirect: (context, state) {
      final onAuthPage = state.matchedLocation == '/login' ||
          state.matchedLocation == '/register';
      if (!isLoggedIn && !onAuthPage) return '/login';
      if (isLoggedIn && onAuthPage) return '/home';
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (_, __) => const LoginScreen()),
      GoRoute(path: '/register', builder: (_, __) => const RegisterScreen()),
      GoRoute(path: '/home', builder: (_, __) => const HomeShell()),
      GoRoute(
  path: '/cocktails/create',
  builder: (_, __) => const CreateCocktailScreen(),
),
GoRoute(
  path: '/cocktails/:id',
  builder: (_, state) => CocktailDetailScreen(
    cocktailId: state.pathParameters['id']!,
  ),
),
    ],
  );
});