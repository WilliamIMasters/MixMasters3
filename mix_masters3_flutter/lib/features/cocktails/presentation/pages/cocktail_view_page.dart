import 'package:flutter/material.dart';

import '../../../auth/data/auth_repository.dart';
import '../../data/cocktail_pocketbase_repository.dart';
import '../../../ingredients/data/ingredient_pocketbase_repository.dart';
import 'cocktail_editor_page.dart';
import '../../domain/models/cocktail.dart';
import '../../domain/models/ingredient_line.dart';

class CocktailViewPage extends StatefulWidget {
  const CocktailViewPage({
    super.key,
    required this.cocktail,
    required this.authRepository,
  });

  final Cocktail cocktail;
  final AuthRepository authRepository;

  @override
  State<CocktailViewPage> createState() => _CocktailViewPageState();
}

class _CocktailViewPageState extends State<CocktailViewPage> {
  late final CocktailPocketBaseRepository _cocktailRepository;
  late final IngredientPocketBaseRepository _ingredientRepository;
  late Future<Map<String, String>> _ingredientNamesFuture;
  late Cocktail _cocktail;

  @override
  void initState() {
    super.initState();
    _cocktailRepository = CocktailPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _ingredientRepository = IngredientPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _cocktail = widget.cocktail;
    _ingredientNamesFuture = _loadIngredientNames();
  }

  Future<Map<String, String>> _loadIngredientNames() async {
    final ingredientIds = _cocktail.ingredientLines
        .map((line) => line.ingredientId.trim())
        .where((id) => id.isNotEmpty)
        .toSet()
        .toList(growable: false);

    if (ingredientIds.isEmpty) return const {};

    final lookups = ingredientIds
        .map(_ingredientRepository.findById)
        .toList(growable: false);
    final ingredients = await Future.wait(lookups);

    final namesById = <String, String>{};
    for (var i = 0; i < ingredients.length; i++) {
      final ingredient = ingredients[i];
      if (ingredient == null || ingredient.id == null) continue;
      namesById[ingredient.id!] = ingredient.name;
    }
    return namesById;
  }

  @override
  Widget build(BuildContext context) {
    final cocktail = _cocktail;
    final colorScheme = Theme.of(context).colorScheme;
    final canEdit =
        cocktail.ownerId != null &&
        cocktail.ownerId!.isNotEmpty &&
        cocktail.ownerId == widget.authRepository.currentUserId;

    return Scaffold(
      appBar: AppBar(
        title: Text(cocktail.name),
        actions: [
          if (canEdit)
            IconButton(
              onPressed: () async {
                final saved = await Navigator.of(context).push<bool>(
                  MaterialPageRoute(
                    builder: (_) => CocktailEditorPage(
                      authRepository: widget.authRepository,
                      initialCocktail: cocktail,
                    ),
                  ),
                );

                if (saved == true) {
                  final id = cocktail.id;
                  if (id != null && id.isNotEmpty) {
                    final refreshed = await _loadCocktailById(id);
                    if (refreshed != null && mounted) {
                      setState(() {
                        _cocktail = refreshed;
                        _ingredientNamesFuture = _loadIngredientNames();
                      });
                    }
                  }
                }
              },
              icon: const Icon(Icons.edit_rounded),
              tooltip: 'Edit cocktail',
            ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: colorScheme.primary.withValues(alpha: 0.12),
              borderRadius: BorderRadius.circular(18),
              border: Border.all(
                color: colorScheme.primary.withValues(alpha: 0.35),
              ),
            ),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Icon(Icons.local_bar_rounded, color: colorScheme.primary),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        cocktail.name,
                        style: Theme.of(context).textTheme.headlineSmall,
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Last edited: ${_formatDate(cocktail.lastEdited)}',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          if ((cocktail.description ?? '').trim().isNotEmpty) ...[
            const SizedBox(height: 16),
            _SectionCard(
              title: 'Description',
              icon: Icons.notes_rounded,
              child: Text(cocktail.description!.trim()),
            ),
          ],
          const SizedBox(height: 12),
          _SectionCard(
            title: 'Specs',
            icon: Icons.tune_rounded,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _specRow(
                  context,
                  icon: Icons.handshake_outlined,
                  label: 'Method',
                  value: cocktail.method,
                ),
                _specRow(
                  context,
                  icon: Icons.wine_bar_outlined,
                  label: 'Glassware',
                  value: cocktail.glassware,
                ),
                _specRow(
                  context,
                  icon: Icons.ac_unit_rounded,
                  label: 'Ice',
                  value: cocktail.ice,
                ),
                _specRow(
                  context,
                  icon: Icons.emoji_food_beverage_outlined,
                  label: 'Garnish',
                  value: cocktail.garnish,
                ),
              ],
            ),
          ),
          const SizedBox(height: 12),
          _SectionCard(
            title: 'Ingredients',
            icon: Icons.format_list_numbered_rounded,
            child: FutureBuilder<Map<String, String>>(
              future: _ingredientNamesFuture,
              builder: (context, snapshot) {
                final namesById = snapshot.data ?? const <String, String>{};
                if (cocktail.ingredientLines.isEmpty) {
                  return const Text('No ingredients listed.');
                }

                return Column(
                  children: cocktail.ingredientLines
                      .asMap()
                      .entries
                      .map(
                        (entry) => Padding(
                          padding: const EdgeInsets.only(bottom: 10),
                          child: _ingredientRow(
                            context: context,
                            index: entry.key + 1,
                            line: entry.value,
                            namesById: namesById,
                          ),
                        ),
                      )
                      .toList(growable: false),
                );
              },
            ),
          ),
          if ((cocktail.prepNotes ?? '').trim().isNotEmpty) ...[
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Prep Notes',
              icon: Icons.restaurant_menu_rounded,
              child: Text(cocktail.prepNotes!.trim()),
            ),
          ],
          if (cocktail.tags.isNotEmpty) ...[
            const SizedBox(height: 12),
            _SectionCard(
              title: 'Tags',
              icon: Icons.sell_rounded,
              child: Wrap(
                spacing: 8,
                runSpacing: 8,
                children: cocktail.tags
                    .map((tag) => Chip(label: Text(_formatTag(tag))))
                    .toList(growable: false),
              ),
            ),
          ],
        ],
      ),
    );
  }

  Future<Cocktail?> _loadCocktailById(String id) async {
    return _cocktailRepository.findById(id);
  }

  Widget _specRow(
    BuildContext context, {
    required IconData icon,
    required String label,
    required String? value,
  }) {
    final normalized = (value ?? '').trim();
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
        decoration: BoxDecoration(
          color: Theme.of(
            context,
          ).colorScheme.surfaceContainerHighest.withValues(alpha: 0.35),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, size: 18),
            const SizedBox(width: 8),
            SizedBox(
              width: 86,
              child: Text(
                label,
                style: Theme.of(
                  context,
                ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
              ),
            ),
            Expanded(child: Text(normalized.isEmpty ? '-' : normalized)),
          ],
        ),
      ),
    );
  }

  Widget _ingredientRow({
    required BuildContext context,
    required int index,
    required IngredientLine line,
    required Map<String, String> namesById,
  }) {
    final qty = line.qty.trim();
    final unit = line.unit.trim();
    final amount = [qty, unit].where((part) => part.isNotEmpty).join(' ');
    final ingredientName = namesById[line.ingredientId] ?? line.ingredientId;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
      decoration: BoxDecoration(
        color: Theme.of(
          context,
        ).colorScheme.surfaceContainerHighest.withValues(alpha: 0.35),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.center,
        children: [
          Container(
            width: 26,
            height: 26,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: Theme.of(
                context,
              ).colorScheme.primary.withValues(alpha: 0.18),
              shape: BoxShape.circle,
            ),
            child: Text(
              '$index',
              style: Theme.of(
                context,
              ).textTheme.labelSmall?.copyWith(fontWeight: FontWeight.w700),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              ingredientName,
              style: Theme.of(
                context,
              ).textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.w600),
            ),
          ),
          if (amount.isNotEmpty) ...[
            const SizedBox(width: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
              decoration: BoxDecoration(
                color: Theme.of(
                  context,
                ).colorScheme.primary.withValues(alpha: 0.2),
                borderRadius: BorderRadius.circular(999),
              ),
              child: Text(
                amount,
                style: Theme.of(context).textTheme.labelMedium,
              ),
            ),
          ],
        ],
      ),
    );
  }

  String _formatDate(DateTime value) {
    final local = value.toLocal();
    final year = local.year.toString().padLeft(4, '0');
    final month = local.month.toString().padLeft(2, '0');
    final day = local.day.toString().padLeft(2, '0');
    return '$year-$month-$day';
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

class _SectionCard extends StatelessWidget {
  const _SectionCard({
    required this.title,
    required this.icon,
    required this.child,
  });

  final String title;
  final IconData icon;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  icon,
                  size: 18,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(width: 8),
                Text(
                  title,
                  style: Theme.of(
                    context,
                  ).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700),
                ),
              ],
            ),
            const SizedBox(height: 10),
            child,
          ],
        ),
      ),
    );
  }
}
