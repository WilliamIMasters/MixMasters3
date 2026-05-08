import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../providers/cocktail_providers.dart';

class CocktailDetailScreen extends ConsumerWidget {
  final String cocktailId;
  const CocktailDetailScreen({super.key, required this.cocktailId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cocktailAsync = ref.watch(cocktailDetailProvider(cocktailId));

    return Scaffold(
      body: cocktailAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (cocktail) => CustomScrollView(
          slivers: [
            SliverAppBar.large(title: Text(cocktail.name)),
            SliverPadding(
              padding: const EdgeInsets.all(16),
              sliver: SliverList.list(
                children: [
                  Wrap(
                    spacing: 8,
                    children: [
                      if (cocktail.method != null)
                        Chip(label: Text(cocktail.method!)),
                      if (cocktail.glassware != null)
                        Chip(label: Text(cocktail.glassware!)),
                      if (cocktail.ice != null)
                        Chip(label: Text('${cocktail.ice!} ice')),
                    ],
                  ),
                  const SizedBox(height: 24),
                  if (cocktail.ingredients.isNotEmpty) ...[
                    Text('Ingredients',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 8),
                    ...cocktail.ingredients.map(
                      (ci) => Padding(
                        padding: const EdgeInsets.symmetric(vertical: 4),
                        child: Row(
                          children: [
                            if (ci.qty != null)
                              SizedBox(
                                width: 48,
                                child: Text(
                                  ci.qty!.toStringAsFixed(
                                      ci.qty! % 1 == 0 ? 0 : 1),
                                  style: const TextStyle(
                                      fontWeight: FontWeight.bold),
                                ),
                              ),
                            if (ci.unit != null)
                              SizedBox(
                                width: 64,
                                child: Text(ci.unit!,
                                    style: const TextStyle(
                                        color: Colors.black54)),
                              ),
                            Expanded(child: Text(ci.ingredient.name)),
                            if (ci.notes != null)
                              Text(
                                ci.notes!,
                                style: const TextStyle(
                                  color: Colors.black45,
                                  fontStyle: FontStyle.italic,
                                ),
                              ),
                          ],
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                  ],
                  if (cocktail.garnish != null) ...[
                    Text('Garnish',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 4),
                    Text(cocktail.garnish!),
                    const SizedBox(height: 24),
                  ],
                  if (cocktail.prepNotes != null) ...[
                    Text('Notes',
                        style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(height: 4),
                    Text(cocktail.prepNotes!),
                  ],
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}