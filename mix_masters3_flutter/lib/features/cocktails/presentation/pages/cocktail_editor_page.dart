import 'package:flutter/material.dart';
import 'package:pocketbase/pocketbase.dart';

import '../../../auth/data/auth_repository.dart';
import '../../../ingredients/data/ingredient_pocketbase_repository.dart';
import '../../../ingredients/domain/models/ingredient.dart';
import '../../data/cocktail_pocketbase_repository.dart';
import '../../domain/models/cocktail.dart';
import '../../domain/models/cocktail_tags.dart';
import '../../domain/models/ingredient_line.dart';

class CocktailEditorPage extends StatefulWidget {
  const CocktailEditorPage({
    super.key,
    required this.authRepository,
    this.initialCocktail,
  });

  final AuthRepository authRepository;
  final Cocktail? initialCocktail;

  bool get isEditing => initialCocktail != null;

  @override
  State<CocktailEditorPage> createState() => _CocktailEditorPageState();
}

class _CocktailEditorPageState extends State<CocktailEditorPage> {
  final _formKey = GlobalKey<FormState>();
  final _nameController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _methodController = TextEditingController();
  final _glasswareController = TextEditingController();
  final _iceController = TextEditingController();
  final _garnishController = TextEditingController();
  final _prepNotesController = TextEditingController();

  late final CocktailPocketBaseRepository _cocktailRepository;
  late final IngredientPocketBaseRepository _ingredientRepository;
  late final Future<List<Ingredient>> _ingredientsFuture;

  final Set<String> _selectedTags = <String>{};
  final List<_EditableIngredientLine> _ingredientLines = [];
  bool _isSaving = false;
  bool _ingredientQueriesHydrated = false;

  @override
  void initState() {
    super.initState();
    _cocktailRepository = CocktailPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _ingredientRepository = IngredientPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _ingredientsFuture = _ingredientRepository.listIngredients();
    _seedInitialValues();
  }

  @override
  void dispose() {
    _nameController.dispose();
    _descriptionController.dispose();
    _methodController.dispose();
    _glasswareController.dispose();
    _iceController.dispose();
    _garnishController.dispose();
    _prepNotesController.dispose();
    for (final line in _ingredientLines) {
      line.dispose();
    }
    super.dispose();
  }

  void _seedInitialValues() {
    final cocktail = widget.initialCocktail;
    if (cocktail != null) {
      _nameController.text = cocktail.name;
      _descriptionController.text = cocktail.description ?? '';
      _methodController.text = cocktail.method ?? '';
      _glasswareController.text = cocktail.glassware ?? '';
      _iceController.text = cocktail.ice ?? '';
      _garnishController.text = cocktail.garnish ?? '';
      _prepNotesController.text = cocktail.prepNotes ?? '';
      _selectedTags.addAll(cocktail.tags);
      for (final line in cocktail.ingredientLines) {
        _ingredientLines.add(
          _EditableIngredientLine(
            qty: line.qty,
            unit: line.unit,
            ingredientId: line.ingredientId,
            ingredientQuery: line.ingredientId,
          ),
        );
      }
    }

    if (_ingredientLines.isEmpty) {
      _ingredientLines.add(_EditableIngredientLine());
    }
  }

  void _addIngredientLine() {
    setState(() {
      _ingredientLines.add(_EditableIngredientLine());
    });
  }

  void _removeIngredientLine(int index) {
    if (_ingredientLines.length == 1) return;
    setState(() {
      final line = _ingredientLines.removeAt(index);
      line.dispose();
    });
  }

  Future<void> _save() async {
    final form = _formKey.currentState;
    if (form == null || !form.validate()) return;

    final ownerId = widget.authRepository.currentUserId;
    if (ownerId.isEmpty) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('You must be logged in to save cocktails.'),
        ),
      );
      return;
    }

    final ingredientLines = _ingredientLines
        .where((line) => line.ingredientId.trim().isNotEmpty)
        .map(
          (line) => IngredientLine(
            qty: line.qtyController.text.trim(),
            unit: line.unitController.text.trim(),
            ingredientId: line.ingredientId.trim(),
          ),
        )
        .toList(growable: false);

    if (ingredientLines.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Add at least one ingredient line.')),
      );
      return;
    }

    setState(() {
      _isSaving = true;
    });

    try {
      final draft = Cocktail(
        id: widget.initialCocktail?.id,
        ownerId: widget.initialCocktail?.ownerId ?? ownerId,
        name: _nameController.text.trim(),
        description: _nullable(_descriptionController.text),
        method: _nullable(_methodController.text),
        glassware: _nullable(_glasswareController.text),
        ice: _nullable(_iceController.text),
        garnish: _nullable(_garnishController.text),
        prepNotes: _nullable(_prepNotesController.text),
        ingredientLines: ingredientLines,
        tags: _selectedTags.toList(growable: false),
        photos: widget.initialCocktail?.photos ?? const [],
        lastEdited: DateTime.now().toUtc(),
      );

      if (widget.isEditing) {
        await _cocktailRepository.update(cocktail: draft, ownerId: ownerId);
      } else {
        await _cocktailRepository.create(cocktail: draft, ownerId: ownerId);
      }

      if (!mounted) return;
      Navigator.of(context).pop(true);
    } on ClientException catch (error) {
      if (!mounted) return;
      final message = error.response['message']?.toString() ?? error.toString();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(message)));
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(error.toString())));
    } finally {
      if (mounted) {
        setState(() {
          _isSaving = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.isEditing ? 'Edit Cocktail' : 'Add Cocktail'),
      ),
      body: FutureBuilder<List<Ingredient>>(
        future: _ingredientsFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Text(
                  'Could not load ingredients: ${snapshot.error}',
                  textAlign: TextAlign.center,
                ),
              ),
            );
          }

          final ingredients = snapshot.data ?? const <Ingredient>[];
          if (!_ingredientQueriesHydrated && ingredients.isNotEmpty) {
            _hydrateIngredientQueries(ingredients);
            _ingredientQueriesHydrated = true;
          }
          return Form(
            key: _formKey,
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                TextFormField(
                  controller: _nameController,
                  decoration: const InputDecoration(labelText: 'Name *'),
                  validator: (value) {
                    if (value == null || value.trim().isEmpty) {
                      return 'Name is required';
                    }
                    return null;
                  },
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _descriptionController,
                  decoration: const InputDecoration(labelText: 'Description'),
                  maxLines: 2,
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _methodController,
                  decoration: const InputDecoration(labelText: 'Method'),
                  maxLines: 2,
                ),
                const SizedBox(height: 10),
                Row(
                  children: [
                    Expanded(
                      child: TextFormField(
                        controller: _glasswareController,
                        decoration: const InputDecoration(
                          labelText: 'Glassware',
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: TextFormField(
                        controller: _iceController,
                        decoration: const InputDecoration(labelText: 'Ice'),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _garnishController,
                  decoration: const InputDecoration(labelText: 'Garnish'),
                ),
                const SizedBox(height: 10),
                TextFormField(
                  controller: _prepNotesController,
                  decoration: const InputDecoration(labelText: 'Prep notes'),
                  maxLines: 3,
                ),
                const SizedBox(height: 16),
                Text('Tags', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  children: CocktailTags.values
                      .map(
                        (tag) => FilterChip(
                          label: Text(_formatTag(tag)),
                          selected: _selectedTags.contains(tag),
                          onSelected: (selected) {
                            setState(() {
                              if (selected) {
                                _selectedTags.add(tag);
                              } else {
                                _selectedTags.remove(tag);
                              }
                            });
                          },
                        ),
                      )
                      .toList(growable: false),
                ),
                const SizedBox(height: 16),
                Row(
                  children: [
                    Text(
                      'Ingredients',
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                    const Spacer(),
                    TextButton.icon(
                      onPressed: _addIngredientLine,
                      icon: const Icon(Icons.add),
                      label: const Text('Add line'),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                ..._ingredientLines.asMap().entries.map((entry) {
                  final index = entry.key;
                  final line = entry.value;
                  return Padding(
                    padding: const EdgeInsets.only(bottom: 10),
                    child: _IngredientLineEditor(
                      index: index + 1,
                      line: line,
                      ingredients: ingredients,
                      onDelete: _ingredientLines.length == 1
                          ? null
                          : () => _removeIngredientLine(index),
                      onIngredientChanged: (value) {
                        setState(() {
                          line.ingredientId = value ?? '';
                        });
                      },
                    ),
                  );
                }),
                const SizedBox(height: 20),
                FilledButton.icon(
                  onPressed: _isSaving ? null : _save,
                  icon: _isSaving
                      ? const SizedBox(
                          height: 16,
                          width: 16,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Icon(Icons.save_rounded),
                  label: Text(
                    widget.isEditing ? 'Save changes' : 'Create cocktail',
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  String? _nullable(String value) {
    final trimmed = value.trim();
    return trimmed.isEmpty ? null : trimmed;
  }

  void _hydrateIngredientQueries(List<Ingredient> ingredients) {
    final nameById = <String, String>{};
    for (final ingredient in ingredients) {
      final id = ingredient.id;
      if (id == null || id.trim().isEmpty) continue;
      nameById[id] = ingredient.name;
    }

    for (final line in _ingredientLines) {
      final ingredientId = line.ingredientId.trim();
      if (ingredientId.isEmpty) continue;
      final ingredientName = nameById[ingredientId];
      if (ingredientName != null && ingredientName.isNotEmpty) {
        line.ingredientQueryController.text = ingredientName;
      }
    }
  }

  String _formatTag(String tag) {
    return tag
        .split('_')
        .map((part) {
          if (part.isEmpty) return part;
          return '${part[0].toUpperCase()}${part.substring(1)}';
        })
        .join(' ');
  }
}

class _EditableIngredientLine {
  _EditableIngredientLine({
    String qty = '',
    String unit = '',
    String ingredientQuery = '',
    this.ingredientId = '',
  }) : qtyController = TextEditingController(text: qty),
       unitController = TextEditingController(text: unit),
       ingredientQueryController = TextEditingController(text: ingredientQuery),
       ingredientFocusNode = FocusNode();

  final TextEditingController qtyController;
  final TextEditingController unitController;
  final TextEditingController ingredientQueryController;
  final FocusNode ingredientFocusNode;
  String ingredientId;

  void dispose() {
    qtyController.dispose();
    unitController.dispose();
    ingredientQueryController.dispose();
    ingredientFocusNode.dispose();
  }
}

class _IngredientLineEditor extends StatelessWidget {
  const _IngredientLineEditor({
    required this.index,
    required this.line,
    required this.ingredients,
    required this.onIngredientChanged,
    this.onDelete,
  });

  final int index;
  final _EditableIngredientLine line;
  final List<Ingredient> ingredients;
  final void Function(String?) onIngredientChanged;
  final VoidCallback? onDelete;

  @override
  Widget build(BuildContext context) {
    final options = ingredients
        .where((ingredient) => ingredient.id != null)
        .toList(growable: false);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Column(
          children: [
            Row(
              children: [
                Text('Line $index'),
                const Spacer(),
                IconButton(
                  onPressed: onDelete,
                  icon: const Icon(Icons.delete_outline),
                  tooltip: 'Delete line',
                ),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: TextFormField(
                    controller: line.qtyController,
                    decoration: const InputDecoration(labelText: 'Qty'),
                  ),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: TextFormField(
                    controller: line.unitController,
                    decoration: const InputDecoration(labelText: 'Unit'),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 10),
            RawAutocomplete<Ingredient>(
              textEditingController: line.ingredientQueryController,
              focusNode: line.ingredientFocusNode,
              displayStringForOption: (option) => option.name,
              optionsBuilder: (value) {
                final query = value.text.trim().toLowerCase();
                if (query.isEmpty) {
                  return options.take(20);
                }
                return options.where(
                  (ingredient) => ingredient.name.toLowerCase().contains(query),
                );
              },
              onSelected: (ingredient) {
                onIngredientChanged(ingredient.id);
              },
              fieldViewBuilder:
                  (
                    context,
                    textEditingController,
                    focusNode,
                    onFieldSubmitted,
                  ) {
                    return TextFormField(
                      controller: textEditingController,
                      focusNode: focusNode,
                      decoration: const InputDecoration(
                        labelText: 'Ingredient',
                        hintText: 'Start typing to search ingredients',
                      ),
                      validator: (_) {
                        if (line.ingredientId.trim().isEmpty) {
                          return 'Select an ingredient from the list';
                        }
                        return null;
                      },
                      onChanged: (_) {
                        final typed = textEditingController.text
                            .trim()
                            .toLowerCase();
                        String? matchedId;
                        for (final ingredient in options) {
                          if (ingredient.name.toLowerCase() == typed) {
                            matchedId = ingredient.id;
                            break;
                          }
                        }
                        onIngredientChanged(matchedId);
                      },
                    );
                  },
              optionsViewBuilder: (context, onSelected, options) {
                final optionList = options.toList(growable: false);
                return Align(
                  alignment: Alignment.topLeft,
                  child: Material(
                    color: Theme.of(context).cardColor,
                    elevation: 8,
                    borderRadius: BorderRadius.circular(12),
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(
                        maxHeight: 220,
                        minWidth: 260,
                        maxWidth: 420,
                      ),
                      child: ListView.builder(
                        padding: const EdgeInsets.symmetric(vertical: 6),
                        shrinkWrap: true,
                        itemCount: optionList.length,
                        itemBuilder: (context, index) {
                          final ingredient = optionList[index];
                          return ListTile(
                            dense: true,
                            title: Text(ingredient.name),
                            onTap: () => onSelected(ingredient),
                          );
                        },
                      ),
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
