import 'package:flutter/material.dart';
import 'colors.dart';
import 'components.dart';
import 'typography.dart';

/// Entry point for the app theme.
///
/// ```dart
/// MaterialApp.router(
///   theme: MixMastersTheme.dark(),
///   darkTheme: MixMastersTheme.dark(),
/// )
/// ```
abstract final class MixMastersTheme {
  static ThemeData dark() {
    final colorScheme = ColorScheme.dark(
      // Accent
      primary:            MixMastersColors.accent,
      onPrimary:          MixMastersColors.onAccent,
      primaryContainer:   MixMastersColors.accentDim,
      onPrimaryContainer: MixMastersColors.ink,
      // Secondary (dimmed copper — secondary actions)
      secondary:          MixMastersColors.accentDim,
      onSecondary:        MixMastersColors.ink,
      secondaryContainer: MixMastersColors.accentSoft,
      onSecondaryContainer: MixMastersColors.accent,
      // Surfaces
      surface:               MixMastersColors.bg2,
      onSurface:             MixMastersColors.ink,
      onSurfaceVariant:      MixMastersColors.inkSec,
      surfaceContainerLowest:  MixMastersColors.bg,
      surfaceContainerLow:     MixMastersColors.bg,
      surfaceContainer:        MixMastersColors.bg2,
      surfaceContainerHigh:    MixMastersColors.bg3,
      surfaceContainerHighest: MixMastersColors.bg3,
      // Borders
      outline:        MixMastersColors.lineStr,
      outlineVariant: MixMastersColors.line,
      // Error
      error:   Color(0xFFC87A6A),
      onError: MixMastersColors.onAccent,
      // Scrim / shadow
      scrim:  MixMastersColors.scrim,
      shadow: MixMastersColors.scrim,
      // Inverse (toasts, snackbars)
      inverseSurface:   MixMastersColors.ink,
      onInverseSurface: MixMastersColors.bg,
      inversePrimary:   MixMastersColors.accentDim,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: colorScheme,

      // Scaffold
      scaffoldBackgroundColor: MixMastersColors.bg,

      // Typography
      textTheme: MixMastersTypography.textTheme,

      // Cursor / selection
      textSelectionTheme: const TextSelectionThemeData(
        cursorColor: MixMastersColors.accent,
        selectionColor: MixMastersColors.accentSoft,
        selectionHandleColor: MixMastersColors.accent,
      ),

      // Components
      cardTheme:              MixMastersComponents.cardTheme,
      inputDecorationTheme:   MixMastersComponents.inputDecorationTheme,
      chipTheme:              MixMastersComponents.chipTheme,
      elevatedButtonTheme:    MixMastersComponents.elevatedButtonTheme,
      textButtonTheme:        MixMastersComponents.textButtonTheme,
      appBarTheme:            MixMastersComponents.appBarTheme,
      navigationBarTheme:     MixMastersComponents.navigationBarTheme,
      dividerTheme:           MixMastersComponents.dividerTheme,
      listTileTheme:          MixMastersComponents.listTileTheme,
      bottomSheetTheme:       MixMastersComponents.bottomSheetTheme,
      snackBarTheme:          MixMastersComponents.snackBarTheme,
      dialogTheme:            MixMastersComponents.dialogTheme,

      // Icon defaults
      iconTheme: const IconThemeData(
        color: MixMastersColors.inkTer,
        size: 22,
      ),

      // No splash / highlight — keeps the premium feel
      splashFactory:      NoSplash.splashFactory,
      highlightColor:     Colors.transparent,
      splashColor:        Colors.transparent,

      // Status bar: light icons on dark scaffold
      // Applied via AnnotatedRegion in the shell; set the default here too.
      brightness: Brightness.dark,
    );
  }
}
