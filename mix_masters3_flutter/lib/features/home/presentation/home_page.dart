import 'package:flutter/material.dart';

import '../../../core/config/app_config.dart';
import '../../auth/data/auth_repository.dart';
import '../../cocktails/data/cocktail_pocketbase_repository.dart';
import '../../cocktails/domain/models/cocktail.dart';
import '../../cocktails/domain/recently_viewed_store.dart';
import '../../cocktails/presentation/pages/cocktail_view_page.dart';

class HomePage extends StatefulWidget {
  const HomePage({
    super.key,
    required this.authRepository,
    required this.recentlyViewedStore,
    required this.onAddCocktail,
    required this.onOpenBrowse,
  });

  final AuthRepository authRepository;
  final RecentlyViewedStore recentlyViewedStore;
  final VoidCallback onAddCocktail;
  final VoidCallback onOpenBrowse;

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  late final CocktailPocketBaseRepository _cocktailRepository;
  Future<List<Cocktail>>? _featuredFuture;

  @override
  void initState() {
    super.initState();
    _cocktailRepository = CocktailPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _loadFeatured();
  }

  Future<void> _loadFeatured() async {
    final featuredIds = AppConfig.featuredCocktailIds;
    if (featuredIds.isEmpty) {
      setState(() {
        _featuredFuture = Future.value(const []);
      });
      return;
    }

    setState(() {
      _featuredFuture = _cocktailRepository.listCocktailsByIds(featuredIds);
    });
  }

  Future<void> _openCocktail(Cocktail cocktail) async {
    await Navigator.of(context).push<bool>(
      MaterialPageRoute(
        builder: (_) => CocktailViewPage(
          cocktail: cocktail,
          authRepository: widget.authRepository,
          recentlyViewedStore: widget.recentlyViewedStore,
        ),
      ),
    );
    if (!mounted) return;
    _loadFeatured();
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: RefreshIndicator(
        onRefresh: _loadFeatured,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(
              'Featured Cocktails',
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 8),
            Text(
              'Featured cocktails are controlled by IDs in AppConfig.',
              style: Theme.of(context).textTheme.bodySmall,
            ),
            const SizedBox(height: 12),
            SizedBox(
              height: 168,
              child: FutureBuilder<List<Cocktail>>(
                future: _featuredFuture,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Center(child: CircularProgressIndicator());
                  }
                  if (snapshot.hasError) {
                    return _HomeMessageCard(
                      icon: Icons.error_outline,
                      title: 'Could not load featured cocktails',
                      subtitle: snapshot.error.toString(),
                    );
                  }

                  final items = snapshot.data ?? const <Cocktail>[];
                  if (items.isEmpty) {
                    return const _HomeMessageCard(
                      icon: Icons.local_bar_outlined,
                      title: 'No featured cocktails yet',
                      subtitle:
                          'Add cocktail record IDs to AppConfig.featuredCocktailIds.',
                    );
                  }

                  return ListView.separated(
                    scrollDirection: Axis.horizontal,
                    itemCount: items.length,
                    separatorBuilder: (_, _) => const SizedBox(width: 10),
                    itemBuilder: (context, index) {
                      final cocktail = items[index];
                      return _FeaturedCard(
                        cocktail: cocktail,
                        onTap: () => _openCocktail(cocktail),
                      );
                    },
                  );
                },
              ),
            ),
            const SizedBox(height: 18),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Quick Actions',
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                    const SizedBox(height: 10),
                    Wrap(
                      spacing: 10,
                      runSpacing: 10,
                      children: [
                        FilledButton.icon(
                          onPressed: widget.onAddCocktail,
                          icon: const Icon(Icons.add_rounded),
                          label: const Text('Add Cocktail'),
                        ),
                        OutlinedButton.icon(
                          onPressed: widget.onOpenBrowse,
                          icon: const Icon(Icons.travel_explore_rounded),
                          label: const Text('Open Browse'),
                        ),
                        OutlinedButton.icon(
                          onPressed: _loadFeatured,
                          icon: const Icon(Icons.refresh_rounded),
                          label: const Text('Refresh Home'),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 18),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Icon(
                      Icons.campaign_rounded,
                      color: Theme.of(context).colorScheme.primary,
                    ),
                    const SizedBox(width: 10),
                    const Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'App News',
                            style: TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                          SizedBox(height: 6),
                          Text(
                            'Home feed is now live with featured and recently viewed cocktails. '
                            'Upcoming: organisation feed and pinned announcements.',
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 18),
            Text(
              'Recently Viewed',
              style: Theme.of(context).textTheme.headlineSmall,
            ),
            const SizedBox(height: 10),
            AnimatedBuilder(
              animation: widget.recentlyViewedStore,
              builder: (context, _) {
                final recent = widget.recentlyViewedStore.items;
                if (recent.isEmpty) {
                  return const _HomeMessageCard(
                    icon: Icons.history_rounded,
                    title: 'No recently viewed cocktails',
                    subtitle:
                        'Open cocktail specs from Browse or Featured to see them here.',
                  );
                }

                return Column(
                  children: recent
                      .take(8)
                      .map((cocktail) {
                        return Padding(
                          padding: const EdgeInsets.only(bottom: 8),
                          child: ListTile(
                            tileColor: Theme.of(
                              context,
                            ).colorScheme.surfaceContainerHigh,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                            leading: const Icon(Icons.local_bar_outlined),
                            title: Text(cocktail.name),
                            subtitle: Text(_subtitle(cocktail)),
                            trailing: const Icon(Icons.chevron_right),
                            onTap: () => _openCocktail(cocktail),
                          ),
                        );
                      })
                      .toList(growable: false),
                );
              },
            ),
          ],
        ),
      ),
    );
  }

  String _subtitle(Cocktail cocktail) {
    final parts = <String>[];
    if ((cocktail.glassware ?? '').trim().isNotEmpty) {
      parts.add(cocktail.glassware!.trim());
    }
    if ((cocktail.method ?? '').trim().isNotEmpty) {
      parts.add(cocktail.method!.trim());
    }
    if (parts.isEmpty) return 'Cocktail';
    return parts.join(' | ');
  }
}

class _FeaturedCard extends StatelessWidget {
  const _FeaturedCard({required this.cocktail, required this.onTap});

  final Cocktail cocktail;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 300,
      child: Card(
        child: InkWell(
          borderRadius: BorderRadius.circular(16),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.all(14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Icon(
                      Icons.star_rounded,
                      color: Theme.of(context).colorScheme.primary,
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'Featured',
                      style: TextStyle(fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  cocktail.name,
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                const SizedBox(height: 8),
                Text(
                  cocktail.description?.trim().isNotEmpty == true
                      ? cocktail.description!.trim()
                      : 'Tap to view full specification.',
                  maxLines: 3,
                  overflow: TextOverflow.ellipsis,
                ),
                const Spacer(),
                Text(
                  '${cocktail.ingredientLines.length} ingredients',
                  style: Theme.of(context).textTheme.labelMedium,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _HomeMessageCard extends StatelessWidget {
  const _HomeMessageCard({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 32),
            const SizedBox(height: 8),
            Text(title, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 6),
            Text(subtitle, textAlign: TextAlign.center),
          ],
        ),
      ),
    );
  }
}
