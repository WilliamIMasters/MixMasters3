import 'package:flutter/material.dart';

import '../../auth/data/auth_repository.dart';
import '../../cocktails/data/cocktail_pocketbase_repository.dart';
import '../../cocktails/domain/models/cocktail.dart';
import '../../cocktails/domain/recently_viewed_store.dart';
import '../../cocktails/presentation/pages/cocktail_view_page.dart';
import '../../cocktails/presentation/widgets/cocktail_preview_card.dart';
import '../../organization/data/membership_repository.dart';

enum BrowseScope { all, mine, organization }

enum BrowseSort { recentlyEdited, nameAsc, ingredientCountDesc }

class BrowsePage extends StatefulWidget {
  const BrowsePage({
    super.key,
    required this.authRepository,
    required this.recentlyViewedStore,
  });

  final AuthRepository authRepository;
  final RecentlyViewedStore recentlyViewedStore;

  @override
  State<BrowsePage> createState() => _BrowsePageState();
}

class _BrowsePageState extends State<BrowsePage> {
  late final CocktailPocketBaseRepository _cocktailRepository;
  late final MembershipRepository _membershipRepository;
  final _searchController = TextEditingController();

  Future<List<Cocktail>>? _cocktailsFuture;
  List<Cocktail> _cocktails = const [];

  BrowseScope _scope = BrowseScope.all;
  BrowseSort _sort = BrowseSort.recentlyEdited;
  String _searchQuery = '';
  String? _selectedGlassware;
  final Set<String> _selectedTags = <String>{};

  @override
  void initState() {
    super.initState();
    _cocktailRepository = CocktailPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _membershipRepository = MembershipRepository(
      pocketBase: widget.authRepository.client,
    );
    _searchController.addListener(_onSearchChanged);
    _loadCocktails();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  void _onSearchChanged() {
    setState(() {
      _searchQuery = _searchController.text.trim().toLowerCase();
    });
  }

  Future<void> _loadCocktails() async {
    final userId = widget.authRepository.currentUserId.trim();
    setState(() {
      _cocktailsFuture = switch (_scope) {
        BrowseScope.all => _cocktailRepository.listCocktails(),
        BrowseScope.mine => _cocktailRepository.listCocktails(ownerId: userId),
        BrowseScope.organization => _loadOrganizationCocktails(userId),
      };
    });
  }

  Future<List<Cocktail>> _loadOrganizationCocktails(String userId) async {
    if (userId.isEmpty) return const [];

    final memberships = await _membershipRepository.listByMember(userId);
    if (memberships.isEmpty) return const [];

    final organizationIds = memberships
        .map((membership) => membership.organizationId)
        .where((id) => id.trim().isNotEmpty)
        .toSet()
        .toList(growable: false);

    final memberIds = <String>{};
    for (final organizationId in organizationIds) {
      final orgMemberships = await _membershipRepository.listByOrganization(
        organizationId,
      );
      for (final membership in orgMemberships) {
        final memberId = membership.memberUserId.trim();
        if (memberId.isNotEmpty) {
          memberIds.add(memberId);
        }
      }
    }

    if (memberIds.isEmpty) return const [];

    final grouped = await Future.wait(
      memberIds.map(
        (memberId) => _cocktailRepository.listCocktails(ownerId: memberId),
      ),
    );

    final unique = <String, Cocktail>{};
    for (final group in grouped) {
      for (final cocktail in group) {
        final id = cocktail.id;
        if (id == null || id.trim().isEmpty) continue;
        unique[id] = cocktail;
      }
    }

    return unique.values.toList(growable: false);
  }

  void _clearAdvancedFilters() {
    setState(() {
      _selectedGlassware = null;
      _selectedTags.clear();
      _sort = BrowseSort.recentlyEdited;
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

  List<String> get _availableGlassware {
    final items =
        _cocktails
            .map((c) => (c.glassware ?? '').trim())
            .where((v) => v.isNotEmpty)
            .toSet()
            .toList()
          ..sort();
    return items;
  }

  List<Cocktail> _applyFilters(List<Cocktail> cocktails) {
    final filtered = cocktails.where((cocktail) {
      final matchesSearch =
          _searchQuery.isEmpty || _matchesSearch(cocktail, _searchQuery);
      final matchesTags =
          _selectedTags.isEmpty ||
          cocktail.tags.any((tag) => _selectedTags.contains(tag));
      final matchesGlassware =
          _selectedGlassware == null ||
          (cocktail.glassware ?? '').trim().toLowerCase() ==
              _selectedGlassware!.toLowerCase();

      return matchesSearch && matchesTags && matchesGlassware;
    }).toList();

    switch (_sort) {
      case BrowseSort.recentlyEdited:
        filtered.sort((a, b) => b.lastEdited.compareTo(a.lastEdited));
        break;
      case BrowseSort.nameAsc:
        filtered.sort(
          (a, b) => a.name.toLowerCase().compareTo(b.name.toLowerCase()),
        );
        break;
      case BrowseSort.ingredientCountDesc:
        filtered.sort(
          (a, b) =>
              b.ingredientLines.length.compareTo(a.ingredientLines.length),
        );
        break;
    }

    return filtered;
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
                hintText: 'Browse cocktails by name, method, garnish, tags...',
                prefixIcon: const Icon(Icons.search),
                suffixIcon: _searchQuery.isEmpty
                    ? null
                    : IconButton(
                        onPressed: _searchController.clear,
                        icon: const Icon(Icons.close),
                        tooltip: 'Clear',
                      ),
              ),
            ),
            const SizedBox(height: 10),
            Row(
              children: [
                SegmentedButton<BrowseScope>(
                  segments: const [
                    ButtonSegment(
                      value: BrowseScope.all,
                      label: Text('All'),
                      icon: Icon(Icons.public),
                    ),
                    ButtonSegment(
                      value: BrowseScope.mine,
                      label: Text('Mine'),
                      icon: Icon(Icons.person),
                    ),
                    ButtonSegment(
                      value: BrowseScope.organization,
                      label: Text('Org'),
                      icon: Icon(Icons.groups),
                    ),
                  ],
                  selected: <BrowseScope>{_scope},
                  onSelectionChanged: (selection) {
                    setState(() {
                      _scope = selection.first;
                    });
                    _loadCocktails();
                  },
                ),
                const Spacer(),
                TextButton.icon(
                  onPressed: _clearAdvancedFilters,
                  icon: const Icon(Icons.filter_alt_off_outlined),
                  label: const Text('Clear Filters'),
                ),
              ],
            ),
            const SizedBox(height: 8),
            ExpansionTile(
              tilePadding: const EdgeInsets.symmetric(horizontal: 4),
              title: const Text('Advanced Search'),
              subtitle: const Text('Glassware, tags, and sorting'),
              children: [
                Padding(
                  padding: const EdgeInsets.fromLTRB(2, 10, 2, 12),
                  child: Column(
                    children: [
                      DropdownButtonFormField<String?>(
                        value: _selectedGlassware,
                        decoration: const InputDecoration(
                          labelText: 'Glassware',
                        ),
                        items: [
                          const DropdownMenuItem<String?>(
                            value: null,
                            child: Text('Any'),
                          ),
                          ..._availableGlassware.map(
                            (glassware) => DropdownMenuItem<String?>(
                              value: glassware,
                              child: Text(glassware),
                            ),
                          ),
                        ],
                        onChanged: (value) {
                          setState(() {
                            _selectedGlassware = value;
                          });
                        },
                      ),
                      const SizedBox(height: 10),
                      DropdownButtonFormField<BrowseSort>(
                        value: _sort,
                        decoration: const InputDecoration(labelText: 'Sort'),
                        items: const [
                          DropdownMenuItem(
                            value: BrowseSort.recentlyEdited,
                            child: Text('Recently edited'),
                          ),
                          DropdownMenuItem(
                            value: BrowseSort.nameAsc,
                            child: Text('Name (A-Z)'),
                          ),
                          DropdownMenuItem(
                            value: BrowseSort.ingredientCountDesc,
                            child: Text('Ingredient count (high-low)'),
                          ),
                        ],
                        onChanged: (value) {
                          if (value == null) return;
                          setState(() {
                            _sort = value;
                          });
                        },
                      ),
                      if (_availableTags.isNotEmpty) ...[
                        const SizedBox(height: 10),
                        Align(
                          alignment: Alignment.centerLeft,
                          child: Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: _availableTags
                                .map((tag) {
                                  final selected = _selectedTags.contains(tag);
                                  return FilterChip(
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
                                  );
                                })
                                .toList(growable: false),
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 6),
            Expanded(
              child: FutureBuilder<List<Cocktail>>(
                future: _cocktailsFuture,
                builder: (context, snapshot) {
                  if (snapshot.connectionState == ConnectionState.waiting) {
                    return const Center(child: CircularProgressIndicator());
                  }
                  if (snapshot.hasError) {
                    return _BrowseMessage(
                      icon: Icons.error_outline,
                      title: 'Failed to load cocktails',
                      subtitle: snapshot.error.toString(),
                      onRetry: _loadCocktails,
                    );
                  }

                  final cocktails = snapshot.data ?? const <Cocktail>[];
                  _cocktails = cocktails;
                  final filtered = _applyFilters(cocktails);

                  if (cocktails.isEmpty) {
                    return _BrowseMessage(
                      icon: Icons.search_off_rounded,
                      title: 'No cocktails available',
                      subtitle: _scope == BrowseScope.mine
                          ? 'No cocktails exist in your personal library yet.'
                          : _scope == BrowseScope.organization
                          ? 'No cocktails found from your organization members.'
                          : 'No accessible cocktails were returned.',
                      onRetry: _loadCocktails,
                    );
                  }

                  if (filtered.isEmpty) {
                    return _BrowseMessage(
                      icon: Icons.filter_alt_off_outlined,
                      title: 'No results for current filters',
                      subtitle: 'Try clearing filters or changing scope.',
                      onRetry: () async {
                        _clearAdvancedFilters();
                      },
                      actionLabel: 'Clear filters',
                    );
                  }

                  return RefreshIndicator(
                    onRefresh: _loadCocktails,
                    child: ListView.builder(
                      itemCount: filtered.length,
                      itemBuilder: (context, index) {
                        final cocktail = filtered[index];
                        return CocktailPreviewCard(
                          cocktail: cocktail,
                          onTap: () {
                            Navigator.of(context)
                                .push<bool>(
                                  MaterialPageRoute(
                                    builder: (_) => CocktailViewPage(
                                      cocktail: cocktail,
                                      authRepository: widget.authRepository,
                                      recentlyViewedStore:
                                          widget.recentlyViewedStore,
                                    ),
                                  ),
                                )
                                .then((_) {
                                  if (mounted) _loadCocktails();
                                });
                          },
                        );
                      },
                    ),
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

class _BrowseMessage extends StatelessWidget {
  const _BrowseMessage({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onRetry,
    this.actionLabel = 'Refresh',
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final Future<void> Function() onRetry;
  final String actionLabel;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 44),
            const SizedBox(height: 10),
            Text(title, style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 6),
            Text(subtitle, textAlign: TextAlign.center),
            const SizedBox(height: 12),
            FilledButton.icon(
              onPressed: onRetry,
              icon: const Icon(Icons.refresh),
              label: Text(actionLabel),
            ),
          ],
        ),
      ),
    );
  }
}
