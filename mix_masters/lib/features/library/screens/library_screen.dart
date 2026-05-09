import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/components.dart';
import '../../../shared/widgets/cocktail_card.dart';
import '../../../shared/widgets/glass_icon.dart';
import '../../cocktails/providers/cocktail_providers.dart';

class LibraryScreen extends ConsumerWidget {
  const LibraryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.watch(ingredientSyncProvider);
    final cocktailsAsync = ref.watch(personalCocktailsProvider);

    return Scaffold(
      backgroundColor: MixMastersColors.bg,
      appBar: AppBar(
        title: const Text('My Specs'),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(0.5),
          child: Divider(
            height: 0.5,
            thickness: 0.5,
            color: MixMastersColors.line,
          ),
        ),
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/cocktails/create'),
        backgroundColor: MixMastersColors.accent,
        foregroundColor: MixMastersColors.onAccent,
        elevation: 0,
        highlightElevation: 0,
        icon: const Icon(Icons.add, size: 20),
        label: Text('New Spec', style: MixMastersTypography.buttonLabel),
      ),
      body: cocktailsAsync.when(
        loading: () => const Center(
          child: CircularProgressIndicator(color: MixMastersColors.accent),
        ),
        error: (e, _) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.error_outline,
                color: MixMastersColors.inkTer,
                size: 32,
              ),
              const SizedBox(height: MixMastersComponents.sp12),
              Text(
                'Failed to load specs',
                style: MixMastersTypography.textTheme.bodyMedium,
              ),
              const SizedBox(height: MixMastersComponents.sp8),
              TextButton(
                onPressed: () =>
                    ref.read(personalCocktailsProvider.notifier).refresh(),
                child: const Text('Try again'),
              ),
            ],
          ),
        ),
        data: (cocktails) => cocktails.isEmpty
            ? _EmptyState(
                onCreateTap: () => context.push('/cocktails/create'),
              )
            : RefreshIndicator(
                color: MixMastersColors.accent,
                backgroundColor: MixMastersColors.bg2,
                onRefresh: () =>
                    ref.read(personalCocktailsProvider.notifier).refresh(),
                child: ListView.separated(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
                  itemCount: cocktails.length,
                  separatorBuilder: (_, __) =>
                      const SizedBox(height: MixMastersComponents.sp8),
                  itemBuilder: (_, i) {
                    final c = cocktails[i];
                    return CocktailCard(
                      cocktail: c,
                      onTap: () => context.push('/cocktails/${c.id}'),
                    );
                  },
                ),
              ),
      ),
    );
  }
}

// ── Empty state ───────────────────────────────────────────────────────────────

class _EmptyState extends StatelessWidget {
  final VoidCallback onCreateTap;
  const _EmptyState({required this.onCreateTap});

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            GlassIcon(
              glassType: 'coupe',
              fillColor: MixMastersColors.inkQuat,
              size: 72,
            ),
            const SizedBox(height: MixMastersComponents.sp22),
            Text(
              'No specs yet',
              style: MixMastersTypography.textTheme.displaySmall?.copyWith(
                color: MixMastersColors.inkSec,
              ),
            ),
            const SizedBox(height: MixMastersComponents.sp8),
            Text(
              'Create your first cocktail spec',
              style: MixMastersTypography.textTheme.bodyMedium,
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: MixMastersComponents.sp24),
            TextButton(
              onPressed: onCreateTap,
              child: const Text('Create a spec'),
            ),
          ],
        ),
      ),
    );
  }
}
