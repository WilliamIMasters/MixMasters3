import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/components.dart';
import '../providers/cocktail_providers.dart';
import '../providers/create_cocktail_notifier.dart';

const _methods   = ['Stirred', 'Shaken', 'Built', 'Thrown', 'Blended', 'Swizzled'];
const _glassware = ['Coupe', 'Rocks', 'Highball', 'Collins', 'Nick & Nora',
                    'Martini', 'Hurricane', 'Mug'];
const _iceOptions = ['Cubed', 'Crushed', 'Block', 'None'];
const _units      = ['ml', 'oz', 'cl', 'dash', 'barspoon', 'drop', 'tsp', 'whole'];

// ── Screen ────────────────────────────────────────────────────────────────────

class CreateCocktailScreen extends ConsumerStatefulWidget {
  const CreateCocktailScreen({super.key});

  @override
  ConsumerState<CreateCocktailScreen> createState() =>
      _CreateCocktailScreenState();
}

class _CreateCocktailScreenState extends ConsumerState<CreateCocktailScreen> {
  final _nameController        = TextEditingController();
  final _garnishController     = TextEditingController();
  final _prepNotesController   = TextEditingController();
  final _ingredientSearchCtrl  = TextEditingController();
  final _nameFocus             = FocusNode();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback(
        (_) => _nameFocus.requestFocus());
  }

  @override
  void dispose() {
    _nameController.dispose();
    _garnishController.dispose();
    _prepNotesController.dispose();
    _ingredientSearchCtrl.dispose();
    _nameFocus.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    final name = _nameController.text.trim();
    final formState = ref.read(createCocktailNotifierProvider);
    if (name.isEmpty || formState.ingredients.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
            content: Text('Add a name and at least one ingredient.')),
      );
      return;
    }

    final success = await ref
        .read(createCocktailNotifierProvider.notifier)
        .submit(
          name: name,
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
    final notifier  = ref.read(createCocktailNotifierProvider.notifier);

    return Scaffold(
      backgroundColor: MixMastersColors.bg,
      resizeToAvoidBottomInset: true,
      body: Column(
        children: [
          _Header(
            nameController: _nameController,
            ingredientCount: formState.ingredients.length,
            submitting: formState.submitting,
            onCancel: () => context.pop(),
            onSave: _save,
          ),
          Expanded(
            child: SingleChildScrollView(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // ── Name ────────────────────────────────────────────
                  _NameField(
                    controller: _nameController,
                    focusNode: _nameFocus,
                  ),
                  // ── Ingredients ──────────────────────────────────────
                  _IngredientsSection(
                    formState: formState,
                    notifier: notifier,
                    searchController: _ingredientSearchCtrl,
                  ),
                  // ── Method ───────────────────────────────────────────
                  _ChipSection(
                    label: 'Method',
                    options: _methods,
                    selected: formState.selectedMethod,
                    onSelect: notifier.selectMethod,
                  ),
                  // ── Glass ────────────────────────────────────────────
                  _ChipSection(
                    label: 'Glass',
                    options: _glassware,
                    selected: formState.selectedGlassware,
                    onSelect: notifier.selectGlassware,
                  ),
                  // ── Ice ──────────────────────────────────────────────
                  _ChipSection(
                    label: 'Ice',
                    options: _iceOptions,
                    selected: formState.selectedIce,
                    onSelect: notifier.selectIce,
                  ),
                  // ── Garnish ──────────────────────────────────────────
                  _BoxedField(
                    label: 'Garnish',
                    controller: _garnishController,
                    hint: 'Orange peel, expressed',
                    maxLines: 1,
                  ),
                  // ── Build notes ──────────────────────────────────────
                  _BoxedField(
                    label: 'Build notes',
                    controller: _prepNotesController,
                    hint: 'Stir with ice 30 turns. Strain into chilled coupe.',
                    maxLines: null,
                  ),
                  if (formState.error != null)
                    Padding(
                      padding: const EdgeInsets.fromLTRB(22, 0, 22, 12),
                      child: Text(
                        formState.error!,
                        style: MixMastersTypography.textTheme.bodySmall
                            ?.copyWith(color: const Color(0xFFC87A6A)),
                      ),
                    ),
                  const SizedBox(height: 48),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Header ────────────────────────────────────────────────────────────────────

class _Header extends StatelessWidget {
  final TextEditingController nameController;
  final int ingredientCount;
  final bool submitting;
  final VoidCallback onCancel;
  final VoidCallback onSave;

  const _Header({
    required this.nameController,
    required this.ingredientCount,
    required this.submitting,
    required this.onCancel,
    required this.onSave,
  });

  @override
  Widget build(BuildContext context) {
    final topPad = MediaQuery.paddingOf(context).top;
    return Container(
      padding: EdgeInsets.fromLTRB(16, topPad + 14, 16, 14),
      decoration: const BoxDecoration(
        border: Border(bottom: MixMastersComponents.hairline),
      ),
      child: Row(
        children: [
          GestureDetector(
            onTap: onCancel,
            child: Text(
              'CANCEL',
              style: MixMastersTypography.ghostButtonLabel.copyWith(
                fontSize: 11,
                color: MixMastersColors.inkSec,
              ),
            ),
          ),
          Expanded(
            child: Text(
              'NEW SPEC',
              textAlign: TextAlign.center,
              style: MixMastersTypography.labelMono.copyWith(
                fontSize: 10,
                letterSpacing: 2.2,
                color: MixMastersColors.ink,
              ),
            ),
          ),
          submitting
              ? const SizedBox(
                  width: 44,
                  height: 16,
                  child: Center(
                    child: SizedBox(
                      width: 14,
                      height: 14,
                      child: CircularProgressIndicator(
                        strokeWidth: 1.5,
                        color: MixMastersColors.accent,
                      ),
                    ),
                  ),
                )
              : ValueListenableBuilder<TextEditingValue>(
                  valueListenable: nameController,
                  builder: (_, val, __) {
                    final canSave =
                        val.text.trim().isNotEmpty && ingredientCount > 0;
                    return GestureDetector(
                      onTap: onSave,
                      child: Text(
                        'SAVE',
                        style: MixMastersTypography.ghostButtonLabel
                            .copyWith(
                          fontSize: 11,
                          color: canSave
                              ? MixMastersColors.accent
                              : MixMastersColors.inkQuat,
                        ),
                      ),
                    );
                  },
                ),
        ],
      ),
    );
  }
}

// ── Name field ────────────────────────────────────────────────────────────────

class _NameField extends StatelessWidget {
  final TextEditingController controller;
  final FocusNode focusNode;
  const _NameField({required this.controller, required this.focusNode});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(22, 20, 22, 14),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          TextField(
            controller: controller,
            focusNode: focusNode,
            keyboardAppearance: Brightness.dark,
            textCapitalization: TextCapitalization.words,
            style: MixMastersTypography.textTheme.displayLarge?.copyWith(
              fontSize: 36,
              height: 1.05,
            ),
            decoration: InputDecoration(
              hintText: 'Cocktail name',
              hintStyle: MixMastersTypography.textTheme.displayLarge?.copyWith(
                fontSize: 36,
                height: 1.05,
                color: MixMastersColors.inkTer,
              ),
              border: InputBorder.none,
              enabledBorder: InputBorder.none,
              focusedBorder: InputBorder.none,
              contentPadding: EdgeInsets.zero,
              filled: false,
            ),
          ),
          const SizedBox(height: 6),
          const Divider(
              color: MixMastersColors.line, thickness: 0.5, height: 0),
        ],
      ),
    );
  }
}

// ── Ingredients section ───────────────────────────────────────────────────────

class _IngredientsSection extends ConsumerWidget {
  final CreateCocktailState formState;
  final CreateCocktailNotifier notifier;
  final TextEditingController searchController;

  const _IngredientsSection({
    required this.formState,
    required this.notifier,
    required this.searchController,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final query        = ref.watch(ingredientQueryProvider);
    final resultsAsync = ref.watch(ingredientSearchProvider(query));

    return Padding(
      padding: const EdgeInsets.fromLTRB(22, 0, 22, 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Header: label + counter
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              const _SectionLabel('Spec'),
              Text(
                '${formState.ingredients.length} ingredient'
                '${formState.ingredients.length == 1 ? '' : 's'}',
                style: GoogleFonts.jetBrainsMono(
                  fontSize: 9.5,
                  color: MixMastersColors.inkTer,
                  letterSpacing: 1.0,
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          // Added ingredient lines
          ...formState.ingredients.asMap().entries.map((entry) {
            final i    = entry.key;
            final line = entry.value;
            return _IngredientLine(
              key: ValueKey('ing_$i'),
              index: i,
              line: line,
              notifier: notifier,
              canRemove: formState.ingredients.length > 1,
            );
          }),
          const SizedBox(height: 8),
          // Search field
          _SearchField(
            controller: searchController,
            onChanged: (v) =>
                ref.read(ingredientQueryProvider.notifier).update(v),
          ),
          // Results dropdown
          if (query.isNotEmpty)
            resultsAsync.when(
              loading: () => const Padding(
                padding: EdgeInsets.symmetric(vertical: 8),
                child: LinearProgressIndicator(
                  color: MixMastersColors.accent,
                  backgroundColor: MixMastersColors.bg3,
                  minHeight: 1,
                ),
              ),
              error: (_, __) => const SizedBox.shrink(),
              data: (results) => results.isEmpty
                  ? Padding(
                      padding: const EdgeInsets.symmetric(vertical: 10),
                      child: Text(
                        'No ingredients found',
                        style: MixMastersTypography.serifItalic.copyWith(
                          color: MixMastersColors.inkTer,
                        ),
                      ),
                    )
                  : Container(
                      decoration: BoxDecoration(
                        color: MixMastersColors.bg2,
                        borderRadius:
                            BorderRadius.circular(MixMastersComponents.rMd),
                        border: Border.all(
                            color: MixMastersColors.lineStr, width: 0.5),
                      ),
                      child: Column(
                        children: results.asMap().entries.map((entry) {
                          final i          = entry.key;
                          final ingredient = entry.value;
                          final isLast     = i == results.length - 1;
                          return GestureDetector(
                            onTap: () {
                              notifier.addIngredient(ingredient);
                              searchController.clear();
                              ref
                                  .read(ingredientQueryProvider.notifier)
                                  .clear();
                            },
                            child: DecoratedBox(
                              decoration: BoxDecoration(
                                border: isLast
                                    ? null
                                    : const Border(
                                        bottom:
                                            MixMastersComponents.hairline),
                              ),
                              child: Padding(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 14, vertical: 11),
                                child: Row(
                                  children: [
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment:
                                            CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            ingredient.name,
                                            style: MixMastersTypography
                                                .textTheme.bodyLarge,
                                          ),
                                          if (ingredient.category != null)
                                            Text(
                                              ingredient.category!
                                                  .toUpperCase(),
                                              style: GoogleFonts
                                                  .jetBrainsMono(
                                                fontSize: 9.5,
                                                color:
                                                    MixMastersColors.inkTer,
                                                letterSpacing: 1.2,
                                              ),
                                            ),
                                        ],
                                      ),
                                    ),
                                    const Icon(Icons.add,
                                        size: 14,
                                        color: MixMastersColors.accent),
                                  ],
                                ),
                              ),
                            ),
                          );
                        }).toList(),
                      ),
                    ),
            ),
        ],
      ),
    );
  }
}

class _SearchField extends StatelessWidget {
  final TextEditingController controller;
  final ValueChanged<String> onChanged;
  const _SearchField({required this.controller, required this.onChanged});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 44,
      decoration: BoxDecoration(
        color: MixMastersColors.bg2,
        borderRadius: BorderRadius.circular(MixMastersComponents.rMd),
        border: Border.all(color: MixMastersColors.lineStr, width: 0.5),
      ),
      child: Row(
        children: [
          const SizedBox(width: 12),
          const Icon(Icons.search, size: 14, color: MixMastersColors.accent),
          const SizedBox(width: 8),
          Expanded(
            child: TextField(
              controller: controller,
              onChanged: onChanged,
              keyboardAppearance: Brightness.dark,
              style: MixMastersTypography.textTheme.bodyMedium
                  ?.copyWith(color: MixMastersColors.ink),
              decoration: InputDecoration(
                hintText: '+ Add ingredient',
                hintStyle: MixMastersTypography.textTheme.bodyMedium
                    ?.copyWith(color: MixMastersColors.inkTer),
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                contentPadding: EdgeInsets.zero,
                filled: false,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _IngredientLine extends ConsumerStatefulWidget {
  final int index;
  final IngredientFormLine line;
  final CreateCocktailNotifier notifier;
  final bool canRemove;

  const _IngredientLine({
    super.key,
    required this.index,
    required this.line,
    required this.notifier,
    required this.canRemove,
  });

  @override
  ConsumerState<_IngredientLine> createState() => _IngredientLineState();
}

class _IngredientLineState extends ConsumerState<_IngredientLine> {
  late final TextEditingController _qtyCtrl;

  @override
  void initState() {
    super.initState();
    _qtyCtrl = TextEditingController(text: widget.line.qty);
  }

  @override
  void dispose() {
    _qtyCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final line = widget.line;

    return DecoratedBox(
      decoration: const BoxDecoration(
        border: Border(bottom: MixMastersComponents.hairline),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            // Qty
            SizedBox(
              width: 44,
              child: TextField(
                controller: _qtyCtrl,
                keyboardType:
                    const TextInputType.numberWithOptions(decimal: true),
                keyboardAppearance: Brightness.dark,
                textAlign: TextAlign.right,
                style: MixMastersTypography.numericMono.copyWith(
                  fontSize: 16,
                  fontWeight: FontWeight.w500,
                  color: MixMastersColors.ink,
                ),
                decoration: InputDecoration(
                  hintText: '—',
                  hintStyle: MixMastersTypography.numericMono.copyWith(
                    fontSize: 16,
                    color: MixMastersColors.inkTer,
                  ),
                  border: InputBorder.none,
                  enabledBorder: InputBorder.none,
                  focusedBorder: InputBorder.none,
                  contentPadding: EdgeInsets.zero,
                  filled: false,
                ),
                onChanged: (v) => widget.notifier.updateIngredientLine(
                    widget.index, line.copyWith(qty: v)),
              ),
            ),
            const SizedBox(width: 8),
            // Unit dropdown
            SizedBox(
              width: 60,
              child: DropdownButton<String>(
                value: _units.contains(line.unit) ? line.unit : 'ml',
                underline: const SizedBox.shrink(),
                dropdownColor: MixMastersColors.bg2,
                isDense: true,
                icon: const SizedBox.shrink(),
                style: GoogleFonts.jetBrainsMono(
                  fontSize: 11,
                  fontWeight: FontWeight.w500,
                  color: MixMastersColors.accent,
                  letterSpacing: 0.8,
                ),
                items: _units
                    .map((u) => DropdownMenuItem(
                          value: u,
                          child: Text(u.toUpperCase()),
                        ))
                    .toList(),
                onChanged: (v) {
                  if (v != null) {
                    widget.notifier.updateIngredientLine(
                        widget.index, line.copyWith(unit: v));
                  }
                },
              ),
            ),
            const SizedBox(width: 8),
            // Ingredient name
            Expanded(
              child: Text(
                line.ingredient.name,
                style: MixMastersTypography.textTheme.bodyLarge,
                overflow: TextOverflow.ellipsis,
              ),
            ),
            const SizedBox(width: 4),
            // Remove
            GestureDetector(
              onTap: widget.canRemove
                  ? () => widget.notifier.removeIngredient(widget.index)
                  : null,
              child: SizedBox(
                width: 24,
                height: 24,
                child: Center(
                  child: Text(
                    '−',
                    style: TextStyle(
                      fontSize: 18,
                      color: widget.canRemove
                          ? MixMastersColors.inkTer
                          : MixMastersColors.inkQuat,
                    ),
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Chip section ──────────────────────────────────────────────────────────────

class _ChipSection extends StatelessWidget {
  final String label;
  final List<String> options;
  final String? selected;
  final ValueChanged<String?> onSelect;

  const _ChipSection({
    required this.label,
    required this.options,
    required this.selected,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(22, 0, 22, 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _SectionLabel(label),
          const SizedBox(height: 8),
          Wrap(
            spacing: 6,
            runSpacing: 6,
            children: options.map((opt) {
              final active = opt == selected;
              return GestureDetector(
                onTap: () => onSelect(active ? null : opt),
                child: Container(
                  padding: const EdgeInsets.symmetric(
                      horizontal: 11, vertical: 6),
                  decoration: BoxDecoration(
                    color: active
                        ? MixMastersColors.accent
                        : Colors.transparent,
                    borderRadius: BorderRadius.circular(
                        MixMastersComponents.rPill),
                    border: active
                        ? null
                        : Border.all(
                            color: MixMastersColors.lineStr,
                            width: 0.5,
                          ),
                  ),
                  child: Text(
                    opt,
                    style: MixMastersTypography.textTheme.bodySmall?.copyWith(
                      color: active
                          ? MixMastersColors.onAccent
                          : MixMastersColors.inkSec,
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }
}

// ── Boxed text field ──────────────────────────────────────────────────────────

class _BoxedField extends StatelessWidget {
  final String label;
  final TextEditingController controller;
  final String hint;
  final int? maxLines;

  const _BoxedField({
    required this.label,
    required this.controller,
    required this.hint,
    this.maxLines = 1,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(22, 0, 22, 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _SectionLabel(label),
          const SizedBox(height: 8),
          TextField(
            controller: controller,
            maxLines: maxLines,
            minLines: 1,
            keyboardAppearance: Brightness.dark,
            style: MixMastersTypography.textTheme.bodyMedium
                ?.copyWith(color: MixMastersColors.ink, height: 1.45),
            decoration: InputDecoration(
              hintText: hint,
              hintStyle: MixMastersTypography.textTheme.bodyMedium
                  ?.copyWith(color: MixMastersColors.inkTer),
              filled: true,
              fillColor: MixMastersColors.bg2,
              contentPadding:
                  const EdgeInsets.symmetric(horizontal: 12, vertical: 12),
              border: OutlineInputBorder(
                borderRadius:
                    BorderRadius.circular(MixMastersComponents.rMd),
                borderSide: MixMastersComponents.hairline,
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius:
                    BorderRadius.circular(MixMastersComponents.rMd),
                borderSide: MixMastersComponents.hairline,
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius:
                    BorderRadius.circular(MixMastersComponents.rMd),
                borderSide: MixMastersComponents.hairlineStr,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Shared: section label ─────────────────────────────────────────────────────

class _SectionLabel extends StatelessWidget {
  final String text;
  const _SectionLabel(this.text);

  @override
  Widget build(BuildContext context) {
    return Text(text.toUpperCase(), style: MixMastersTypography.labelMono);
  }
}
