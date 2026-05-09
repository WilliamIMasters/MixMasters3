import 'package:flutter/material.dart';

/// Speakeasy dark palette.
/// All opaque-blend values are pre-computed as const ARGB integers so the
/// entire class is const-safe — no runtime `withOpacity` calls.
abstract final class MixMastersColors {
  // ── Background ramp ──────────────────────────────────────────────────
  static const Color bg  = Color(0xFF13100C); // deep espresso — scaffold
  static const Color bg2 = Color(0xFF1A1410); // cards / elevated surfaces
  static const Color bg3 = Color(0xFF221B15); // inputs / elevated-2

  // ── Borders / hairlines ──────────────────────────────────────────────
  // copper(0xC87F5A) @ 10 %  →  alpha = round(0.10 × 255) = 26  = 0x1A
  static const Color line    = Color(0x1AC87F5A);
  // copper(0xC87F5A) @ 20 %  →  alpha = round(0.20 × 255) = 51  = 0x33
  static const Color lineStr = Color(0x33C87F5A);

  // ── Ink (text) ───────────────────────────────────────────────────────
  static const Color ink     = Color(0xFFF5EBDF); // warm cream — primary
  // cream @ 62 %  →  alpha = round(0.62 × 255) = 158 = 0x9E
  static const Color inkSec  = Color(0x9EF5EBDF);
  // cream @ 40 %  →  alpha = round(0.40 × 255) = 102 = 0x66
  static const Color inkTer  = Color(0x66F5EBDF);
  // cream @ 22 %  →  alpha = round(0.22 × 255) =  56 = 0x38
  static const Color inkQuat = Color(0x38F5EBDF);

  // ── Accent — toasted copper ──────────────────────────────────────────
  static const Color accent     = Color(0xFFC87F5A);
  static const Color accentDim  = Color(0xFF8A5A40);
  // copper @ 14 %  →  alpha = round(0.14 × 255) = 36  = 0x24
  static const Color accentSoft = Color(0x24C87F5A);

  /// Dark espresso — used as foreground on accent-filled surfaces.
  static const Color onAccent = Color(0xFF1A0F08);

  // ── Profile / tag palette ────────────────────────────────────────────
  // Used as chip border + label; fills are transparent.
  static const Color spirit   = Color(0xFFA85A3A);
  static const Color bitter   = Color(0xFFA86B4A);
  static const Color smoke    = Color(0xFF7A6A5A);
  static const Color herbal   = Color(0xFF7D8A5A);
  static const Color sour     = Color(0xFFC8A050);
  static const Color sweet    = Color(0xFFC87A8A);
  static const Color tropical = Color(0xFFC8794A);
  static const Color refresh  = Color(0xFF7DA08A);

  // ── Scrim ────────────────────────────────────────────────────────────
  // bg @ 80 %  →  alpha = round(0.80 × 255) = 204 = 0xCC
  static const Color scrim = Color(0xCC13100C);

  // ── Nav bar background ───────────────────────────────────────────────
  // bg @ 97 %  →  alpha = round(0.97 × 255) = 247 = 0xF7
  static const Color navBarBg = Color(0xF713100C);
}
