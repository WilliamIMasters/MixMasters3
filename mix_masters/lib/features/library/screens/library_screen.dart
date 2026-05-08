import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../cocktails/providers/cocktail_providers.dart';

class LibraryScreen extends ConsumerWidget {
  const LibraryScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.watch(ingredientSyncProvider);
    final cocktailsAsync = ref.watch(personalCocktailsProvider);

    return Scaffold(
      appBar: AppBar(title: const Text('Library')),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => context.push('/cocktails/create'),
        icon: const Icon(Icons.add),
        label: const Text('New spec'),
      ),
      body: cocktailsAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Failed to load cocktails'),
              const SizedBox(height: 8),
              TextButton(
                onPressed: () =>
                    ref.read(personalCocktailsProvider.notifier).refresh(),
                child: const Text('Try again'),
              ),
            ],
          ),
        ),
        data: (cocktails) => cocktails.isEmpty
            ? const Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(Icons.local_bar, size: 64, color: Colors.black26),
                    SizedBox(height: 16),
                    Text(
                      'No specs yet — create your first one',
                      style: TextStyle(color: Colors.black45),
                    ),
                  ],
                ),
              )
            : RefreshIndicator(
                onRefresh: () =>
                    ref.read(personalCocktailsProvider.notifier).refresh(),
                child: ListView.separated(
                  padding: const EdgeInsets.fromLTRB(16, 16, 16, 96),
                  itemCount: cocktails.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 8),
                  itemBuilder: (_, i) {
                    final c = cocktails[i];
                    return Card(
                      child: ListTile(
                        title: Text(c.name),
                        subtitle: Text(
                          [c.method, c.glassware]
                              .whereType<String>()
                              .join(' · '),
                        ),
                        trailing: const Icon(Icons.chevron_right),
                        onTap: () => context.push('/cocktails/${c.id}'),
                      ),
                    );
                  },
                ),
              ),
      ),
    );
  }
}