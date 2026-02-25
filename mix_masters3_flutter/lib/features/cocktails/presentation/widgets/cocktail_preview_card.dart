import 'package:flutter/material.dart';

import '../../domain/models/cocktail.dart';

class CocktailPreviewCard extends StatelessWidget {
  const CocktailPreviewCard({super.key, required this.cocktail, this.onTap});

  final Cocktail cocktail;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final subtitleParts = <String>[];
    if ((cocktail.glassware ?? '').trim().isNotEmpty) {
      subtitleParts.add(cocktail.glassware!.trim());
    }
    if ((cocktail.method ?? '').trim().isNotEmpty) {
      subtitleParts.add(cocktail.method!.trim());
    }
    if ((cocktail.garnish ?? '').trim().isNotEmpty) {
      subtitleParts.add('Garnish: ${cocktail.garnish!.trim()}');
    }

    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(12),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(
                      cocktail.name,
                      style: Theme.of(context).textTheme.titleMedium,
                    ),
                  ),
                  const SizedBox(width: 8),
                  Text(
                    _formatDate(cocktail.lastEdited),
                    style: Theme.of(context).textTheme.labelMedium,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              if (subtitleParts.isNotEmpty)
                Text(
                  subtitleParts.join(' | '),
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              const SizedBox(height: 8),
              Text(
                '${cocktail.ingredientLines.length} ingredients',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              if (cocktail.tags.isNotEmpty) ...[
                const SizedBox(height: 8),
                Wrap(
                  spacing: 6,
                  runSpacing: 6,
                  children: cocktail.tags
                      .take(3)
                      .map(
                        (tag) => Chip(
                          label: Text(_formatTag(tag)),
                          visualDensity: VisualDensity.compact,
                        ),
                      )
                      .toList(growable: false),
                ),
              ],
            ],
          ),
        ),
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
