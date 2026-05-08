import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../providers/cocktail_providers.dart';
import '../providers/create_cocktail_notifier.dart';

const _methods = ['Stirred', 'Shaken', 'Built', 'Blended', 'Thrown'];
const _glassware = [
  'Coupe', 'Rocks', 'Highball', 'Nick & Nora',
  'Martini', 'Collins', 'Flute'
];
const _iceOptions = ['Cubed', 'Crushed', 'Block', 'None'];
const _units = ['ml', 'oz', 'cl', 'dash', 'barspoon', 'drop', 'tsp', 'whole'];

class CreateCocktailScreen extends ConsumerStatefulWidget {
  const CreateCocktailScreen({super.key});

  @override
  ConsumerState<CreateCocktailScreen> createState() =>
      _CreateCocktailScreenState();
}

class _CreateCocktailScreenState
    extends ConsumerState<CreateCocktailScreen> {
  final _nameController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _garnishController = TextEditingController();
  final _prepNotesController = TextEditingController();
  final _ingredientSearchController = TextEditingController();

  String? _selectedMethod;
  String? _selectedGlassware;
  String? _selectedIce;

  @override
  void dispose() {
    _nameController.dispose();
    _descriptionController.dispose();
    _garnishController.dispose();
    _prepNotesController.dispose();
    _ingredientSearchController.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_nameController.text.trim().isEmpty) return;
    final success = await ref
        .read(createCocktailNotifierProvider.notifier)
        .submit(
          name: _nameController.text.trim(),
          description: _descriptionController.text.trim().isEmpty
              ? null
              : _descriptionController.text.trim(),
          method: _selectedMethod,
          glassware: _selectedGlassware,
          ice: _selectedIce,
          garnish: _garnishController.text.trim().isEmpty
              ? null
              : _garnishController.text.trim(),
          prepNotes: _prepNotesController.text.trim().isEmpty
              ? null
              : _prepNotesController.text.trim(),
        );

    if (success && mounted) {
      ref.read(personalCocktailsProvider.notifier).refresh();
      context.pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final formState = ref.watch(createCocktailNotifierProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('New spec'),
        actions: [
          formState.submitting
              ? const Padding(
                  padding: EdgeInsets.all(16),
                  child: SizedBox(
                    width: 20,
                    height: 20,
                    child: CircularProgressIndicator(strokeWidth: 2),
                  ),
                )
              : TextButton(
                  onPressed: _submit,
                  child: const Text('Save'),
                ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            controller: _nameController,
            decoration: const InputDecoration(
              labelText: 'Name *',
              border: OutlineInputBorder(),
            ),
            textCapitalization: TextCapitalization.words,
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _descriptionController,
            decoration: const InputDecoration(
              labelText: 'Description',
              border: OutlineInputBorder(),
            ),
            maxLines: 2,
          ),
          const SizedBox(height: 24),
          _SectionLabel('Method'),
          _ChipSelector(
            options: _methods,
            selected: _selectedMethod,
            onSelected: (v) => setState(() => _selectedMethod = v),
          ),
          const SizedBox(height: 16),
          _SectionLabel('Glassware'),
          _ChipSelector(
            options: _glassware,
            selected: _selectedGlassware,
            onSelected: (v) => setState(() => _selectedGlassware = v),
          ),
          const SizedBox(height: 16),
          _SectionLabel('Ice'),
          _ChipSelector(
            options: _iceOptions,
            selected: _selectedIce,
            onSelected: (v) => setState(() => _selectedIce = v),
          ),
          const SizedBox(height: 24),
          _SectionLabel('Ingredients'),
          const SizedBox(height: 8),
          _IngredientSearch(
              searchController: _ingredientSearchController),
          const SizedBox(height: 8),
          if (formState.ingredients.isNotEmpty)
            ReorderableListView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: formState.ingredients.length,
              onReorder: (o, n) => ref
                  .read(createCocktailNotifierProvider.notifier)
                  .reorderIngredients(o, n),
              itemBuilder: (_, i) {
                final line = formState.ingredients[i];
                return _IngredientLineEditor(
                  key: ValueKey('${line.ingredient.id}_$i'),
                  index: i,
                  line: line,
                );
              },
            ),
          const SizedBox(height: 24),
          TextField(
            controller: _garnishController,
            decoration: const InputDecoration(
              labelText: 'Garnish',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 16),
          TextField(
            controller: _prepNotesController,
            decoration: const InputDecoration(
              labelText: 'Prep notes',
              border: OutlineInputBorder(),
            ),
            maxLines: 3,
          ),
          if (formState.error != null) ...[
            const SizedBox(height: 16),
            Text(formState.error!,
                style: const TextStyle(color: Colors.red)),
          ],
          const SizedBox(height: 32),
        ],
      ),
    );
  }
}

class _IngredientSearch extends ConsumerStatefulWidget {
  final TextEditingController searchController;
  const _IngredientSearch({required this.searchController});

  @override
  ConsumerState<_IngredientSearch> createState() =>
      _IngredientSearchState();
}

class _IngredientSearchState extends ConsumerState<_IngredientSearch> {
  String _query = '';

  @override
  Widget build(BuildContext context) {
    final resultsAsync = ref.watch(ingredientSearchProvider(_query));

    return Column(
      children: [
        TextField(
          controller: widget.searchController,
          decoration: const InputDecoration(
            labelText: 'Add ingredient',
            border: OutlineInputBorder(),
            prefixIcon: Icon(Icons.search),
          ),
          onChanged: (v) => setState(() => _query = v),
        ),
        if (_query.isNotEmpty)
          resultsAsync.when(
            loading: () => const LinearProgressIndicator(),
            error: (_, __) => const SizedBox.shrink(),
            data: (results) => results.isEmpty
                ? const Padding(
                    padding: EdgeInsets.all(8),
                    child: Text(
                      'No ingredients found',
                      style: TextStyle(color: Colors.black45),
                    ),
                  )
                : Card(
                    margin: EdgeInsets.zero,
                    child: Column(
                      children: results
                          .map(
                            (ingredient) => ListTile(
                              title: Text(ingredient.name),
                              subtitle: ingredient.category != null
                                  ? Text(ingredient.category!)
                                  : null,
                              onTap: () {
                                ref
                                    .read(createCocktailNotifierProvider
                                        .notifier)
                                    .addIngredient(ingredient);
                                widget.searchController.clear();
                                setState(() => _query = '');
                              },
                            ),
                          )
                          .toList(),
                    ),
                  ),
          ),
      ],
    );
  }
}

class _IngredientLineEditor extends ConsumerWidget {
  final int index;
  final IngredientFormLine line;
  const _IngredientLineEditor(
      {super.key, required this.index, required this.line});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final notifier =
        ref.read(createCocktailNotifierProvider.notifier);

    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: Padding(
        padding: const EdgeInsets.fromLTRB(12, 8, 4, 8),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    line.ingredient.name,
                    style: const TextStyle(fontWeight: FontWeight.w600),
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.close, size: 18),
                  onPressed: () => notifier.removeIngredient(index),
                ),
                const Icon(Icons.drag_handle, color: Colors.black38),
              ],
            ),
            Row(
              children: [
                SizedBox(
                  width: 72,
                  child: TextFormField(
                    initialValue: line.qty,
                    decoration: const InputDecoration(
                      labelText: 'Qty',
                      isDense: true,
                    ),
                    keyboardType: TextInputType.number,
                    onChanged: (v) => notifier.updateIngredientLine(
                        index, line.copyWith(qty: v)),
                  ),
                ),
                const SizedBox(width: 12),
                DropdownButton<String>(
                  value: _units.contains(line.unit) ? line.unit : 'ml',
                  isDense: true,
                  items: _units
                      .map((u) =>
                          DropdownMenuItem(value: u, child: Text(u)))
                      .toList(),
                  onChanged: (v) => notifier.updateIngredientLine(
                      index, line.copyWith(unit: v)),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: TextFormField(
                    initialValue: line.notes,
                    decoration: const InputDecoration(
                      labelText: 'Note',
                      isDense: true,
                    ),
                    onChanged: (v) => notifier.updateIngredientLine(
                        index, line.copyWith(notes: v)),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _SectionLabel extends StatelessWidget {
  final String text;
  const _SectionLabel(this.text);

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.only(bottom: 4),
        child:
            Text(text, style: Theme.of(context).textTheme.titleSmall),
      );
}

class _ChipSelector extends StatelessWidget {
  final List<String> options;
  final String? selected;
  final ValueChanged<String?> onSelected;
  const _ChipSelector({
    required this.options,
    required this.selected,
    required this.onSelected,
  });

  @override
  Widget build(BuildContext context) => Wrap(
        spacing: 8,
        children: options
            .map((o) => ChoiceChip(
                  label: Text(o),
                  selected: selected == o,
                  onSelected: (v) => onSelected(v ? o : null),
                ))
            .toList(),
      );
}