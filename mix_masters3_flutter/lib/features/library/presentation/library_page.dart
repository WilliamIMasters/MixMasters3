import 'package:flutter/material.dart';

import '../../auth/data/auth_repository.dart';
import '../../cocktails/data/cocktail_pocketbase_repository.dart';
import '../../cocktails/domain/models/cocktail.dart';
import '../../cocktails/domain/recently_viewed_store.dart';
import '../../cocktails/presentation/pages/cocktail_view_page.dart';
import '../../cocktails/presentation/widgets/cocktail_preview_card.dart';

class LibraryPage extends StatefulWidget {
  const LibraryPage({
    super.key,
    required this.authRepository,
    required this.recentlyViewedStore,
    this.reloadSignal = 0,
  });

  final AuthRepository authRepository;
  final RecentlyViewedStore recentlyViewedStore;
  final int reloadSignal;

  @override
  State<LibraryPage> createState() => _LibraryPageState();
}

class _LibraryPageState extends State<LibraryPage> {
  late final CocktailPocketBaseRepository _cocktailRepository;
  final _searchController = TextEditingController();

  Future<List<Cocktail>>? _cocktailsFuture;
  List<Cocktail> _cocktails = const [];
  String _searchQuery = '';
  final Set<String> _selectedTags = <String>{};

  @override
  void initState() {
    super.initState();
    _cocktailRepository = CocktailPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _loadCocktails();
    _searchController.addListener(_onSearchChanged);
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  @override
  void didUpdateWidget(covariant LibraryPage oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.reloadSignal != widget.reloadSignal) {
      _loadCocktails();
    }
  }

  void _onSearchChanged() {
    setState(() {
      _searchQuery = _searchController.text.trim().toLowerCase();
    });
  }

  Future<void> _loadCocktails() async {
    final userId = widget.authRepository.currentUserId;
    if (userId.isEmpty) {
      setState(() {
        _cocktailsFuture = Future.value(const []);
      });
      return;
    }

    setState(() {
      _cocktailsFuture = _cocktailRepository.listCocktails(ownerId: userId);
    });
  }

  List<String> get _availableTags {
    final tags = <String>{};
    for (final cocktail in _cocktails) {
      tags.addAll(cocktail.tags);
    }
    final sorted = tags.toList()..sort();
    return sorted;
  }

  List<Cocktail> _applyFilters(List<Cocktail> cocktails) {
    return cocktails
        .where((cocktail) {
          final matchesSearch =
              _searchQuery.isEmpty || _matchesSearch(cocktail, _searchQuery);
          final matchesTagFilter =
              _selectedTags.isEmpty ||
              cocktail.tags.any((tag) => _selectedTags.contains(tag));
          return matchesSearch && matchesTagFilter;
        })
        .toList(growable: false);
  }

  bool _matchesSearch(Cocktail cocktail, String query) {
    final searchFields = <String>[
      cocktail.name,
      cocktail.description ?? '',
      cocktail.method ?? '',
      cocktail.glassware ?? '',
      cocktail.ice ?? '',
      cocktail.garnish ?? '',
      cocktail.prepNotes ?? '',
      ...cocktail.tags,
    ];
    return searchFields.any((field) => field.toLowerCase().contains(query));
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
        child: Column(
          children: [
            TextField(
              controller: _searchController,
              decoration: InputDecoration(
                hintText: 'Search cocktails, methods, tags...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _searchQuery.isEmpty
                    ? null
                    : IconButton(
                        onPressed: () {
                          _searchController.clear();
                        },
                        icon: const Icon(Icons.close),
                        tooltip: 'Clear',
                      ),
                border: const OutlineInputBorder(),
              ),
            ),
            const SizedBox(height: 10),
            Expanded(
              child: FutureBuilder<List<Cocktail>>(
                future: _cocktailsFuture,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Center(child: CircularProgressIndicator());
                  }

                  if (snapshot.hasError) {
                    return _ErrorView(
                      message: snapshot.error.toString(),
                      onRetry: _loadCocktails,
                    );
                  }

                  final cocktails = snapshot.data ?? const <Cocktail>[];
                  _cocktails = cocktails;
                  final filteredCocktails = _applyFilters(cocktails);

                  if (cocktails.isEmpty) {
                    return _EmptyState(
                      title: 'No cocktails found',
                      subtitle:
                          'No cocktails are assigned to this account yet.',
                      onRefresh: _loadCocktails,
                    );
                  }

                  return Column(
                    children: [
                      if (_availableTags.isNotEmpty)
                        SizedBox(
                          height: 42,
                          child: ListView(
                            scrollDirection: Axis.horizontal,
                            children: [
                              ..._availableTags.map((tag) {
                                final selected = _selectedTags.contains(tag);
                                return Padding(
                                  padding: const EdgeInsets.only(right: 8),
                                  child: FilterChip(
                                    label: Text(_formatTag(tag)),
                                    selected: selected,
                                    onSelected: (_) {
                                      setState(() {
                                        if (selected) {
                                          _selectedTags.remove(tag);
                                        } else {
                                          _selectedTags.add(tag);
                                        }
                                      });
                                    },
                                  ),
                                );
                              }),
                            ],
                          ),
                        ),
                      const SizedBox(height: 8),
                      Expanded(
                        child: RefreshIndicator(
                          onRefresh: _loadCocktails,
                          child: filteredCocktails.isEmpty
                              ? ListView(
                                  children: const [
                                    SizedBox(height: 120),
                                    Center(
                                      child: Text(
                                        'No cocktails match the current filters.',
                                      ),
                                    ),
                                  ],
                                )
                              : ListView.builder(
                                  itemCount: filteredCocktails.length,
                                  itemBuilder: (context, index) {
                                    final cocktail = filteredCocktails[index];
                                    return CocktailPreviewCard(
                                      cocktail: cocktail,
                                      onTap: () {
                                        Navigator.of(context)
                                            .push<bool>(
                                              MaterialPageRoute(
                                                builder: (_) => CocktailViewPage(
                                                  cocktail: cocktail,
                                                  authRepository:
                                                      widget.authRepository,
                                                  recentlyViewedStore: widget
                                                      .recentlyViewedStore,
                                                ),
                                              ),
                                            )
                                            .then((_) {
                                              if (mounted) {
                                                _loadCocktails();
                                              }
                                            });
                                      },
                                    );
                                  },
                                ),
                        ),
                      ),
                    ],
                  );
                },
              ),
            ),
          ],
        ),
      ),
    );
  }

  String _formatTag(String tag) {
    return tag
        .split('_')
        .map((word) {
          if (word.isEmpty) return word;
          final first = word.substring(0, 1).toUpperCase();
          final rest = word.substring(1).toLowerCase();
          return '$first$rest';
        })
        .join(' ');
  }
}

class _EmptyState extends StatelessWidget {
  const _EmptyState({
    required this.title,
    required this.subtitle,
    required this.onRefresh,
  });

  final String title;
  final String subtitle;
  final Future<void> Function() onRefresh;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(title, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text(subtitle, textAlign: TextAlign.center),
            const SizedBox(height: 12),
            OutlinedButton.icon(
              onPressed: onRefresh,
              icon: const Icon(Icons.refresh),
              label: const Text('Refresh'),
            ),
          ],
        ),
      ),
    );
  }
}

class _ErrorView extends StatelessWidget {
  const _ErrorView({required this.message, required this.onRetry});

  final String message;
  final Future<void> Function() onRetry;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(Icons.error_outline, size: 44),
            const SizedBox(height: 12),
            Text(
              'Failed to load cocktails',
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            Text(message, textAlign: TextAlign.center),
            const SizedBox(height: 12),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh),
              label: const Text('Try again'),
            ),
          ],
        ),
      ),
    );
  }
}
