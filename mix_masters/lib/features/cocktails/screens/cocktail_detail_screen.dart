import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';

import '../../../core/theme/colors.dart';
import '../../../core/theme/typography.dart';
import '../../../core/theme/components.dart';
import '../../../data/models/cocktail.dart';
import '../../../data/models/cocktail_ingredient.dart';
import '../providers/cocktail_providers.dart';

// ── Entry point ───────────────────────────────────────────────────────────────

class CocktailDetailScreen extends ConsumerWidget {
  final String cocktailId;
  const CocktailDetailScreen({super.key, required this.cocktailId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cocktailAsync = ref.watch(cocktailDetailProvider(cocktailId));
    return Scaffold(
      backgroundColor: MixMastersColors.bg,
      body: cocktailAsync.when(
        loading: () => const Center(
          child: CircularProgressIndicator(color: MixMastersColors.accent),
        ),
        error: (e, _) => Center(
          child: Text('Error: $e',
              style: MixMastersTypography.textTheme.bodyMedium),
        ),
        data: (cocktail) => _DetailBody(cocktail: cocktail),
      ),
    );
  }
}

// ── Body ──────────────────────────────────────────────────────────────────────

class _DetailBody extends StatelessWidget {
  final Cocktail cocktail;
  const _DetailBody({required this.cocktail});

  @override
  Widget build(BuildContext context) {
    // Use prepNotes as build steps (split by newline).
    final steps = cocktail.prepNotes
            ?.split('\n')
            .map((s) => s.trim())
            .where((s) => s.isNotEmpty)
            .toList() ??
        [];

    // First tag is the eyebrow label; the rest become profile chips.
    final eyebrow = cocktail.tags.isNotEmpty ? cocktail.tags.first : null;
    final profileTags =
        cocktail.tags.length > 1 ? cocktail.tags.sublist(1) : <String>[];

    return CustomScrollView(
      slivers: [
        SliverToBoxAdapter(
          child: _HeroSection(
            cocktail: cocktail,
            eyebrow: eyebrow,
          ),
        ),
        SliverPadding(
          padding: const EdgeInsets.symmetric(
              horizontal: MixMastersComponents.sp22),
          sliver: SliverList.list(
            children: [
              _SpecSection(cocktail: cocktail),
              if (steps.isNotEmpty) _MethodSection(steps: steps),
              if (cocktail.garnish != null)
                _GarnishSection(garnish: cocktail.garnish!),
              if (profileTags.isNotEmpty)
                _ProfileSection(tags: profileTags),
              const SizedBox(height: 100),
            ],
          ),
        ),
      ],
    );
  }
}

// ── Hero ──────────────────────────────────────────────────────────────────────

class _HeroSection extends StatelessWidget {
  final Cocktail cocktail;
  final String? eyebrow;
  const _HeroSection({required this.cocktail, required this.eyebrow});

  @override
  Widget build(BuildContext context) {
    final topPad = MediaQuery.paddingOf(context).top + 8;

    return Container(
      height: 360,
      decoration: const BoxDecoration(
        gradient: RadialGradient(
          center: Alignment.topCenter,
          radius: 1.2,
          colors: [
            MixMastersColors.accentDim,
            MixMastersColors.bg3,
            MixMastersColors.bg,
          ],
          stops: [0.0, 0.5, 1.0],
        ),
      ),
      child: Padding(
        padding: EdgeInsets.fromLTRB(16, topPad, 16, 0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            // Back + share row
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _GlassPill(
                  onTap: () => context.pop(),
                  child: const Icon(Icons.arrow_back,
                      color: MixMastersColors.ink, size: 17),
                ),
                _GlassPill(
                  onTap: () {
                    // TODO: share spec via share_plus
                  },
                  child: const Icon(Icons.ios_share,
                      color: MixMastersColors.ink, size: 17),
                ),
              ],
            ),
            const SizedBox(height: 8),
            // Glass icon
            _GlassIcon(
              glassType: cocktail.glassware,
              fillColor: MixMastersColors.accent,
              size: 100,
            ),
            const SizedBox(height: 18),
            // Tag eyebrow
            if (eyebrow != null) ...[
              Text(
                eyebrow!.toUpperCase(),
                style: GoogleFonts.jetBrainsMono(
                  fontSize: 9.5,
                  fontWeight: FontWeight.w600,
                  letterSpacing: 4.4,
                  color: MixMastersColors.accent,
                ),
              ),
              const SizedBox(height: 6),
            ],
            // Title
            Text(
              cocktail.name,
              textAlign: TextAlign.center,
              style: MixMastersTypography.textTheme.displayLarge?.copyWith(
                height: 1.0,
              ),
            ),
            const SizedBox(height: 12),
            // Meta row
            _MetaRow(cocktail: cocktail),
          ],
        ),
      ),
    );
  }
}

/// Frosted-glass pill button used in the hero top-row.
class _GlassPill extends StatelessWidget {
  final VoidCallback onTap;
  final Widget child;
  const _GlassPill({required this.onTap, required this.child});

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(MixMastersComponents.rMd),
        child: BackdropFilter(
          filter: ui.ImageFilter.blur(sigmaX: 20, sigmaY: 20),
          child: Container(
            width: 36,
            height: 36,
            decoration: BoxDecoration(
              // black @ 40%
              color: const Color(0x66000000),
              borderRadius: BorderRadius.circular(MixMastersComponents.rMd),
              border: Border.all(
                  color: MixMastersColors.lineStr, width: 0.5),
            ),
            alignment: Alignment.center,
            child: child,
          ),
        ),
      ),
    );
  }
}

class _MetaRow extends StatelessWidget {
  final Cocktail cocktail;
  const _MetaRow({required this.cocktail});

  @override
  Widget build(BuildContext context) {
    final parts = <String>[
      if (cocktail.method != null) cocktail.method!,
      if (cocktail.glassware != null) cocktail.glassware!,
      if (cocktail.ice != null) '${cocktail.ice!} ice',
    ];
    if (parts.isEmpty) return const SizedBox.shrink();

    final monoStyle = GoogleFonts.jetBrainsMono(
      fontSize: 10,
      letterSpacing: 1.0,
      color: MixMastersColors.inkSec,
    );
    final dotStyle = GoogleFonts.jetBrainsMono(
      fontSize: 10,
      color: MixMastersColors.inkQuat,
    );

    return Wrap(
      alignment: WrapAlignment.center,
      children: [
        for (int i = 0; i < parts.length; i++) ...[
          if (i > 0) Text(' · ', style: dotStyle),
          Text(parts[i].toUpperCase(), style: monoStyle),
        ],
      ],
    );
  }
}

// ── Spec section ──────────────────────────────────────────────────────────────

class _SpecSection extends StatelessWidget {
  final Cocktail cocktail;
  const _SpecSection({required this.cocktail});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 14),
        const _SectionLabel('Spec'),
        const SizedBox(height: 10),
        ...cocktail.ingredients.asMap().entries.map((entry) {
          final isLast = entry.key == cocktail.ingredients.length - 1;
          return _IngredientRow(ci: entry.value, isLast: isLast);
        }),
      ],
    );
  }
}

class _IngredientRow extends StatelessWidget {
  final CocktailIngredient ci;
  final bool isLast;
  const _IngredientRow({required this.ci, required this.isLast});

  @override
  Widget build(BuildContext context) {
    final qtyStr = ci.qty == null
        ? null
        : ci.qty! % 1 == 0
            ? ci.qty!.toInt().toString()
            : ci.qty!.toStringAsFixed(1);

    return DecoratedBox(
      decoration: BoxDecoration(
        border: isLast
            ? null
            : const Border(bottom: MixMastersComponents.hairline),
      ),
      child: Padding(
        padding: const EdgeInsets.symmetric(vertical: 11),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.baseline,
          textBaseline: TextBaseline.alphabetic,
          children: [
            // Qty + unit — 70 px column
            SizedBox(
              width: 70,
              child: RichText(
                text: TextSpan(
                  children: [
                    if (qtyStr != null)
                      TextSpan(
                        text: qtyStr,
                        style: MixMastersTypography.numericMono.copyWith(
                          color: MixMastersColors.accent,
                        ),
                      ),
                    if (ci.unit != null && ci.unit!.isNotEmpty)
                      TextSpan(
                        text: ' ${ci.unit}',
                        style: MixMastersTypography.numericMono.copyWith(
                          fontSize: 10,
                          color: Color.from(
                            alpha: MixMastersColors.accent.a * 0.70,
                            red: MixMastersColors.accent.r,
                            green: MixMastersColors.accent.g,
                            blue: MixMastersColors.accent.b,
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
            // Ingredient name
            Expanded(
              child: Text(
                ci.ingredient.name,
                style: MixMastersTypography.textTheme.bodyLarge,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ── Method section ────────────────────────────────────────────────────────────

class _MethodSection extends StatelessWidget {
  final List<String> steps;
  const _MethodSection({required this.steps});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 24),
        const _SectionLabel('Method'),
        const SizedBox(height: 12),
        ...steps.asMap().entries.map(
              (e) => _StepRow(index: e.key, step: e.value),
            ),
      ],
    );
  }
}

class _StepRow extends StatelessWidget {
  final int index;
  final String step;
  const _StepRow({required this.index, required this.step});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 10),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 22,
            child: Padding(
              padding: const EdgeInsets.only(top: 2),
              child: Text(
                (index + 1).toString().padLeft(2, '0'),
                style: MixMastersTypography.numericMono.copyWith(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: MixMastersColors.accent,
                ),
              ),
            ),
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Text(
              step,
              style: MixMastersTypography.textTheme.bodyMedium?.copyWith(
                height: 1.45,
                color: MixMastersColors.ink,
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ── Garnish section ───────────────────────────────────────────────────────────

class _GarnishSection extends StatelessWidget {
  final String garnish;
  const _GarnishSection({required this.garnish});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 24),
        const _SectionLabel('Garnish'),
        const SizedBox(height: 8),
        Text(
          garnish,
          style: MixMastersTypography.serifItalic.copyWith(
            fontSize: 17,
            color: MixMastersColors.ink,
          ),
        ),
      ],
    );
  }
}

// ── Profile section ───────────────────────────────────────────────────────────

class _ProfileSection extends StatelessWidget {
  final List<String> tags;
  const _ProfileSection({required this.tags});

  static Color _colorFor(String tag) {
    return switch (tag.toLowerCase()) {
      'smoky' || 'smoke' || 'peaty'         => MixMastersColors.smoke,
      'sour' || 'citrus' || 'tart'          => MixMastersColors.sour,
      'sweet'                               => MixMastersColors.sweet,
      'herbal' || 'botanical'               => MixMastersColors.herbal,
      'spirit' || 'boozy'                   => MixMastersColors.spirit,
      'bitter' || 'amaro'                   => MixMastersColors.bitter,
      'tropical' || 'fruity'                => MixMastersColors.tropical,
      'refreshing' || 'refresh' || 'light'  => MixMastersColors.refresh,
      _ => MixMastersColors.accent,
    };
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 24),
        const _SectionLabel('Profile'),
        const SizedBox(height: 10),
        Wrap(
          spacing: 6,
          runSpacing: 6,
          children: tags.map((tag) {
            final color = _colorFor(tag);
            return Container(
              padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 5),
              decoration: BoxDecoration(
                color: Colors.transparent,
                borderRadius:
                    BorderRadius.circular(MixMastersComponents.rPill),
                border: Border.all(color: color, width: 0.5),
              ),
              child: Text(
                tag,
                style: MixMastersTypography.textTheme.bodySmall
                    ?.copyWith(color: color),
              ),
            );
          }).toList(),
        ),
      ],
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

// ── Glass icon ────────────────────────────────────────────────────────────────
// Self-contained CustomPainter — 100×100 logical viewport scaled to [size].

class _GlassIcon extends StatelessWidget {
  final String? glassType;
  final Color fillColor;
  final double size;
  const _GlassIcon(
      {required this.glassType, required this.fillColor, this.size = 120});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: _GlassPainter(glassType: glassType ?? '', fillColor: fillColor),
      ),
    );
  }
}

class _GlassPainter extends CustomPainter {
  final String glassType;
  final Color fillColor;
  const _GlassPainter({required this.glassType, required this.fillColor});

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 100, size.height / 100);
    final path = _pathFor(glassType);
    canvas.drawPath(
      path,
      Paint()
        ..color = Color.from(
          alpha: fillColor.a * 0.55,
          red: fillColor.r,
          green: fillColor.g,
          blue: fillColor.b,
        )
        ..style = PaintingStyle.fill,
    );
    canvas.drawPath(
      path,
      Paint()
        ..color = MixMastersColors.inkTer
        ..style = PaintingStyle.stroke
        ..strokeWidth = 0.8
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );
    canvas.restore();
  }

  static Path _pathFor(String type) {
    final key = type.toLowerCase().replaceAll(RegExp(r'[\s&]'), '');
    return switch (key) {
      'rocks' || 'oldfashioned' => _rocks(),
      'highball'                => _highball(),
      'collins'                 => _collins(),
      'martini'                 => _martini(),
      'nicknora'                => _nickNora(),
      'flute'                   => _flute(),
      'hurricane'               => _hurricane(),
      _                         => _coupe(),
    };
  }

  static Path _coupe() => Path()
    ..moveTo(11, 22)
    ..quadraticBezierTo(13, 60, 48, 65)
    ..lineTo(48, 84)
    ..lineTo(36, 84)
    ..lineTo(36, 88)
    ..lineTo(64, 88)
    ..lineTo(64, 84)
    ..lineTo(52, 84)
    ..lineTo(52, 65)
    ..quadraticBezierTo(87, 60, 89, 22)
    ..close();

  static Path _rocks() => Path()
    ..addRRect(RRect.fromLTRBR(16, 30, 84, 88, const Radius.circular(4)));

  static Path _highball() => Path()
    ..addRRect(RRect.fromLTRBR(32, 12, 68, 88, const Radius.circular(3)));

  static Path _collins() => Path()
    ..addRRect(RRect.fromLTRBR(24, 12, 76, 88, const Radius.circular(3)));

  static Path _martini() => Path()
    ..moveTo(8, 22)
    ..lineTo(48, 65)
    ..lineTo(48, 84)
    ..lineTo(36, 84)
    ..lineTo(36, 88)
    ..lineTo(64, 88)
    ..lineTo(64, 84)
    ..lineTo(52, 84)
    ..lineTo(52, 65)
    ..lineTo(92, 22)
    ..close();

  static Path _nickNora() => Path()
    ..moveTo(22, 28)
    ..quadraticBezierTo(22, 65, 48, 68)
    ..lineTo(48, 84)
    ..lineTo(36, 84)
    ..lineTo(36, 88)
    ..lineTo(64, 88)
    ..lineTo(64, 84)
    ..lineTo(52, 84)
    ..lineTo(52, 68)
    ..quadraticBezierTo(78, 65, 78, 28)
    ..close();

  static Path _flute() => Path()
    ..moveTo(36, 12)
    ..cubicTo(42, 12, 44, 32, 44, 60)
    ..cubicTo(44, 72, 42, 82, 42, 88)
    ..lineTo(58, 88)
    ..cubicTo(58, 82, 56, 72, 56, 60)
    ..cubicTo(56, 32, 58, 12, 64, 12)
    ..close();

  static Path _hurricane() => Path()
    ..moveTo(28, 12)
    ..cubicTo(28, 12, 18, 36, 18, 50)
    ..cubicTo(18, 64, 28, 80, 28, 88)
    ..lineTo(72, 88)
    ..cubicTo(72, 80, 82, 64, 82, 50)
    ..cubicTo(82, 36, 72, 12, 72, 12)
    ..close();

  @override
  bool shouldRepaint(_GlassPainter old) =>
      old.glassType != glassType || old.fillColor != fillColor;
}
