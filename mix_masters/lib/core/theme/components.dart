import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'colors.dart';
import 'typography.dart';

/// Radii, spacing scale, and Material component theme overrides.
abstract final class MixMastersComponents {
  // ── Radii ─────────────────────────────────────────────────────────────
  static const double rSm   = 6;
  static const double rMd   = 10;
  static const double rLg   = 14;
  static const double rXl   = 26;
  static const double rPill = 999;

  // ── 4-based spacing scale ─────────────────────────────────────────────
  static const double sp4  = 4;
  static const double sp6  = 6;
  static const double sp8  = 8;
  static const double sp10 = 10;
  static const double sp12 = 12;
  static const double sp14 = 14;
  static const double sp16 = 16;
  static const double sp22 = 22;
  static const double sp24 = 24;
  static const double sp32 = 32;

  // ── Reusable border sides ─────────────────────────────────────────────
  static const BorderSide hairline    = BorderSide(
    color: MixMastersColors.line,
    width: 0.5,
  );
  static const BorderSide hairlineStr = BorderSide(
    color: MixMastersColors.lineStr,
    width: 0.5,
  );

  // ── Cards ─────────────────────────────────────────────────────────────
  static CardThemeData get cardTheme => CardThemeData(
    color: MixMastersColors.bg2,
    elevation: 0,
    shadowColor: Colors.transparent,
    surfaceTintColor: Colors.transparent,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(rLg),
      side: hairline,
    ),
    margin: EdgeInsets.zero,
  );

  // ── Inputs ────────────────────────────────────────────────────────────
  static InputDecorationTheme get inputDecorationTheme => InputDecorationTheme(
    filled: true,
    fillColor: MixMastersColors.bg2,
    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
    hintStyle: MixMastersTypography.textTheme.bodyMedium?.copyWith(
      color: MixMastersColors.inkTer,
    ),
    labelStyle: MixMastersTypography.textTheme.bodyMedium?.copyWith(
      color: MixMastersColors.inkTer,
    ),
    floatingLabelStyle: MixMastersTypography.textTheme.bodySmall?.copyWith(
      color: MixMastersColors.accent,
    ),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(rMd),
      borderSide: hairline,
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(rMd),
      borderSide: hairline,
    ),
    focusedBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(rMd),
      borderSide: hairlineStr,
    ),
    errorBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(rMd),
      borderSide: const BorderSide(color: Color(0xFFC87A6A), width: 0.5),
    ),
    focusedErrorBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(rMd),
      borderSide: const BorderSide(color: Color(0xFFC87A6A), width: 1),
    ),
  );

  // ── Chips ─────────────────────────────────────────────────────────────
  //
  // Inactive  : transparent fill, 0.5 lineStr border, inkSec text
  // Active    : accent fill, no border, onAccent text
  // "Soft"    : use accentSoft fill + accent border + accent text at call site
  static ChipThemeData get chipTheme => ChipThemeData(
    backgroundColor: Colors.transparent,
    selectedColor: MixMastersColors.accent,
    disabledColor: Colors.transparent,
    side: hairlineStr,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(rPill),
    ),
    padding: const EdgeInsets.symmetric(horizontal: 11, vertical: 6),
    labelStyle: MixMastersTypography.textTheme.bodySmall?.copyWith(
      color: MixMastersColors.inkSec,
    ),
    secondaryLabelStyle: MixMastersTypography.textTheme.bodySmall?.copyWith(
      color: MixMastersColors.onAccent,
    ),
    selectedShadowColor: Colors.transparent,
    shadowColor: Colors.transparent,
    showCheckmark: false,
    elevation: 0,
    pressElevation: 0,
  );

  // ── Primary button (accent fill) ──────────────────────────────────────
  static ElevatedButtonThemeData get elevatedButtonTheme =>
      ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: MixMastersColors.accent,
          foregroundColor: MixMastersColors.onAccent,
          disabledBackgroundColor: MixMastersColors.accentDim,
          disabledForegroundColor: MixMastersColors.onAccent,
          minimumSize: const Size.fromHeight(44),
          elevation: 0,
          shadowColor: Colors.transparent,
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(rMd),
          ),
          textStyle: MixMastersTypography.buttonLabel,
        ),
      );

  // ── Ghost button (transparent, accent text) ────────────────────────────
  static TextButtonThemeData get textButtonTheme => TextButtonThemeData(
    style: TextButton.styleFrom(
      foregroundColor: MixMastersColors.accent,
      textStyle: MixMastersTypography.ghostButtonLabel,
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(rMd),
      ),
    ),
  );

  /// Static [ButtonStyle] for icon buttons (36×36, bg2 fill, lineStr border).
  /// Apply via `IconButton(style: MixMastersComponents.iconButtonStyle, ...)`.
  static ButtonStyle get iconButtonStyle => IconButton.styleFrom(
    backgroundColor: MixMastersColors.bg2,
    foregroundColor: MixMastersColors.inkTer,
    fixedSize: const Size(36, 36),
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(rMd),
      side: hairlineStr,
    ),
    padding: EdgeInsets.zero,
  );

  // ── App bar ───────────────────────────────────────────────────────────
  static AppBarTheme get appBarTheme => AppBarTheme(
    backgroundColor: MixMastersColors.bg,
    foregroundColor: MixMastersColors.ink,
    elevation: 0,
    scrolledUnderElevation: 0,
    surfaceTintColor: Colors.transparent,
    titleTextStyle: MixMastersTypography.textTheme.titleMedium,
    iconTheme: const IconThemeData(
      color: MixMastersColors.inkSec,
      size: 22,
    ),
    actionsIconTheme: const IconThemeData(
      color: MixMastersColors.inkTer,
      size: 22,
    ),
    toolbarHeight: 56,
  );

  // ── Navigation bar ────────────────────────────────────────────────────
  // The frosted-glass backdrop blur and bottom-to-top gradient must be
  // implemented in the shell widget (HomeShell) using BackdropFilter +
  // a translucent Container; this theme sets colour tokens only.
  static NavigationBarThemeData get navigationBarTheme =>
      NavigationBarThemeData(
        backgroundColor: MixMastersColors.navBarBg,
        surfaceTintColor: Colors.transparent,
        shadowColor: Colors.transparent,
        indicatorColor: Colors.transparent,
        elevation: 0,
        height: 64,
        labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
        iconTheme: WidgetStateProperty.resolveWith((states) {
          final active = states.contains(WidgetState.selected);
          return IconThemeData(
            color: active ? MixMastersColors.accent : MixMastersColors.inkTer,
            size: 22,
          );
        }),
        labelTextStyle: WidgetStateProperty.resolveWith((states) {
          final active = states.contains(WidgetState.selected);
          return GoogleFonts.jetBrainsMono(
            fontSize: 9.5,
            fontWeight: FontWeight.w600,
            letterSpacing: 1.4,
            color:
                active ? MixMastersColors.accent : MixMastersColors.inkTer,
          );
        }),
      );

  // ── Divider ───────────────────────────────────────────────────────────
  static const DividerThemeData dividerTheme = DividerThemeData(
    color: MixMastersColors.line,
    thickness: 0.5,
    space: 0,
  );

  // ── List tile ─────────────────────────────────────────────────────────
  static ListTileThemeData get listTileTheme => ListTileThemeData(
    tileColor: Colors.transparent,
    contentPadding:
        const EdgeInsets.symmetric(horizontal: sp16, vertical: sp4),
    iconColor: MixMastersColors.inkTer,
    titleTextStyle: MixMastersTypography.textTheme.bodyMedium,
    subtitleTextStyle: MixMastersTypography.textTheme.bodySmall,
    minVerticalPadding: sp8,
  );

  // ── Bottom sheet ──────────────────────────────────────────────────────
  static BottomSheetThemeData get bottomSheetTheme => BottomSheetThemeData(
    backgroundColor: MixMastersColors.bg2,
    surfaceTintColor: Colors.transparent,
    elevation: 0,
    shape: const RoundedRectangleBorder(
      borderRadius: BorderRadius.vertical(top: Radius.circular(rLg)),
      side: BorderSide(color: MixMastersColors.line, width: 0.5),
    ),
    dragHandleColor: MixMastersColors.lineStr,
  );

  // ── Snack bar ─────────────────────────────────────────────────────────
  static SnackBarThemeData get snackBarTheme => SnackBarThemeData(
    backgroundColor: MixMastersColors.bg3,
    contentTextStyle: MixMastersTypography.textTheme.bodySmall?.copyWith(
      color: MixMastersColors.ink,
    ),
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(rMd),
      side: hairline,
    ),
    behavior: SnackBarBehavior.floating,
    elevation: 0,
  );

  // ── Dialog ────────────────────────────────────────────────────────────
  static DialogThemeData get dialogTheme => DialogThemeData(
    backgroundColor: MixMastersColors.bg2,
    surfaceTintColor: Colors.transparent,
    elevation: 0,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.circular(rLg),
      side: hairline,
    ),
    titleTextStyle: MixMastersTypography.textTheme.titleMedium,
    contentTextStyle: MixMastersTypography.textTheme.bodyMedium,
  );
}
