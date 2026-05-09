import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'colors.dart';

/// Named text styles for the speakeasy dark theme.
///
/// Standard Material slots are exposed via [textTheme].
/// Non-standard roles (serifItalic, numericMono, labelMono, buttonLabel)
/// are exposed as named static getters.
abstract final class MixMastersTypography {
  // ── Material TextTheme ───────────────────────────────────────────────

  static TextTheme get textTheme => TextTheme(
    // Screen titles, cocktail names — Cormorant Garamond 36sp
    displayLarge: _cormorant(
      size: 36,
      weight: FontWeight.w400,
      height: 1.05,
      letterSpacing: -0.18,
    ),
    // Card / section titles — Cormorant Garamond 22sp
    displaySmall: _cormorant(
      size: 22,
      weight: FontWeight.w400,
      height: 1.05,
    ),
    // Larger body — Inter Tight 15sp medium
    bodyLarge: _inter(size: 15, weight: FontWeight.w500),
    // Default body — Inter Tight 14sp
    bodyMedium: _inter(
      size: 14,
      weight: FontWeight.w400,
      color: MixMastersColors.inkSec,
    ),
    // Ingredient lists — Inter Tight 12sp
    bodySmall: _inter(
      size: 12,
      weight: FontWeight.w400,
      color: MixMastersColors.inkSec,
    ),
    // Page / dialog headings
    titleLarge:  _inter(size: 17, weight: FontWeight.w700),
    titleMedium: _inter(size: 15, weight: FontWeight.w600),
    titleSmall:  _inter(size: 13, weight: FontWeight.w600),
    // Section labels, tab labels, metadata caps
    labelSmall: _monoStyle(
      size: 10,
      weight: FontWeight.w600,
      letterSpacing: 1.8,
      color: MixMastersColors.inkTer,
    ),
    // Counts, short metadata
    labelMedium: _inter(size: 12, weight: FontWeight.w500),
    labelLarge:  _inter(size: 13, weight: FontWeight.w600),
  );

  // ── Named non-standard styles ─────────────────────────────────────────

  /// Cormorant italic 13sp — garnish, prep notes, flavour descriptors.
  static TextStyle get serifItalic => _cormorant(
    size: 13,
    weight: FontWeight.w400,
    italic: true,
    color: MixMastersColors.inkSec,
  );

  /// JetBrains Mono 14sp — quantities, ABV, counters.
  /// Always carries tabular figures.
  static TextStyle get numericMono => _monoStyle(
    size: 14,
    weight: FontWeight.w500,
    fontFeatures: const [FontFeature.tabularFigures()],
    color: MixMastersColors.ink,
  );

  /// JetBrains Mono 10sp 600 — SECTION LABELS, standalone mono tags.
  static TextStyle get labelMono => _monoStyle(
    size: 10,
    weight: FontWeight.w600,
    letterSpacing: 1.8,
    color: MixMastersColors.inkTer,
  );

  /// JetBrains Mono 11sp 600 — primary / ghost button labels (uppercase).
  static TextStyle get buttonLabel => _monoStyle(
    size: 11,
    weight: FontWeight.w600,
    letterSpacing: 1.4,
    color: MixMastersColors.onAccent,
  );

  /// [buttonLabel] tinted with [MixMastersColors.accent] for ghost buttons.
  static TextStyle get ghostButtonLabel =>
      buttonLabel.copyWith(color: MixMastersColors.accent);

  // ── Internal helpers ─────────────────────────────────────────────────

  static TextStyle _cormorant({
    required double size,
    required FontWeight weight,
    double? height,
    double? letterSpacing,
    bool italic = false,
    Color? color,
  }) =>
      GoogleFonts.cormorantGaramond(
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? FontStyle.italic : FontStyle.normal,
        height: height,
        letterSpacing: letterSpacing,
        color: color ?? MixMastersColors.ink,
      );

  static TextStyle _inter({
    required double size,
    required FontWeight weight,
    double? letterSpacing,
    Color? color,
  }) =>
      GoogleFonts.interTight(
        fontSize: size,
        fontWeight: weight,
        letterSpacing: letterSpacing,
        color: color ?? MixMastersColors.ink,
      );

  static TextStyle _monoStyle({
    required double size,
    required FontWeight weight,
    double? letterSpacing,
    List<FontFeature>? fontFeatures,
    Color? color,
  }) =>
      GoogleFonts.jetBrainsMono(
        fontSize: size,
        fontWeight: weight,
        letterSpacing: letterSpacing,
        fontFeatures: fontFeatures,
        color: color ?? MixMastersColors.inkTer,
      );
}
