import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../core/theme/colors.dart';
import '../../core/theme/typography.dart';
import '../../core/theme/components.dart';
import '../../data/models/cocktail.dart';
import 'glass_icon.dart';

/// Themed card for displaying a cocktail preview.
///
/// Left panel: bg3 strip with a [GlassIcon] scaled to the card height.
/// Right area: name (serif 22sp) + meta row (method · glassware or
/// ingredient count), trailing tag pill and chevron.
///
/// Accepts an optional [onTap] callback; callers decide navigation.
class CocktailCard extends StatelessWidget {
  final Cocktail cocktail;
  final VoidCallback? onTap;

  const CocktailCard({super.key, required this.cocktail, this.onTap});

  /// Maps a tag string to its palette colour.
  static Color tagColor(String tag) => switch (tag.toLowerCase()) {
        'spirit' || 'spirits'    => MixMastersColors.spirit,
        'bitter' || 'bitters'    => MixMastersColors.bitter,
        'smoke'  || 'smoky'      => MixMastersColors.smoke,
        'herbal' || 'herb'       => MixMastersColors.herbal,
        'sour'   || 'citrus'     => MixMastersColors.sour,
        'sweet'  || 'dessert'    => MixMastersColors.sweet,
        'tropical'               => MixMastersColors.tropical,
        'refresh'|| 'fresh'      => MixMastersColors.refresh,
        _                        => MixMastersColors.inkTer,
      };

  @override
  Widget build(BuildContext context) {
    final metaParts = [cocktail.method, cocktail.glassware].whereType<String>();
    final metaLine = metaParts.isNotEmpty
        ? metaParts.join(' · ')
        : cocktail.ingredients.isNotEmpty
            ? '${cocktail.ingredients.length} ingredients'
            : null;

    final firstTag = cocktail.tags.isNotEmpty ? cocktail.tags.first : null;

    return ClipRRect(
      borderRadius: BorderRadius.circular(MixMastersComponents.rLg),
      child: Container(
        decoration: BoxDecoration(
          color: MixMastersColors.bg2,
          borderRadius: BorderRadius.circular(MixMastersComponents.rLg),
          border: Border.all(color: MixMastersColors.line, width: 0.5),
        ),
        child: Material(
          color: Colors.transparent,
          child: InkWell(
            onTap: onTap,
            splashColor: MixMastersColors.accentSoft,
            highlightColor: MixMastersColors.accentSoft,
            child: IntrinsicHeight(
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  // ── Left glass panel ──────────────────────────────────
                  Container(
                    width: 60,
                    color: MixMastersColors.bg3,
                    child: Center(
                      child: GlassIcon(
                        glassType: cocktail.glassware,
                        fillColor: MixMastersColors.accentDim,
                        size: 40,
                      ),
                    ),
                  ),
                  // ── Hairline separator ────────────────────────────────
                  Container(width: 0.5, color: MixMastersColors.line),
                  // ── Name + meta ───────────────────────────────────────
                  Expanded(
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: MixMastersComponents.sp12,
                        vertical: MixMastersComponents.sp10,
                      ),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.center,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Text(
                                  cocktail.name,
                                  style: MixMastersTypography.textTheme.displaySmall,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                ),
                                if (metaLine != null) ...[
                                  const SizedBox(height: 3),
                                  Text(
                                    metaLine,
                                    style: GoogleFonts.jetBrainsMono(
                                      fontSize: 10,
                                      fontWeight: FontWeight.w500,
                                      letterSpacing: 0.4,
                                      color: MixMastersColors.inkTer,
                                    ),
                                  ),
                                ],
                              ],
                            ),
                          ),
                          if (firstTag != null) ...[
                            const SizedBox(width: MixMastersComponents.sp8),
                            _TagPill(firstTag),
                          ],
                          const SizedBox(width: MixMastersComponents.sp6),
                          const Icon(
                            Icons.chevron_right,
                            color: MixMastersColors.inkQuat,
                            size: 18,
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _TagPill extends StatelessWidget {
  final String tag;
  const _TagPill(this.tag);

  @override
  Widget build(BuildContext context) {
    final color = CocktailCard.tagColor(tag);
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
      decoration: BoxDecoration(
        border: Border.all(
          color: Color.from(
            alpha: color.a * 0.5,
            red: color.r,
            green: color.g,
            blue: color.b,
          ),
          width: 0.5,
        ),
        borderRadius: BorderRadius.circular(MixMastersComponents.rPill),
      ),
      child: Text(
        tag.toUpperCase(),
        style: GoogleFonts.jetBrainsMono(
          fontSize: 8.5,
          fontWeight: FontWeight.w600,
          letterSpacing: 1.2,
          color: color,
        ),
      ),
    );
  }
}
