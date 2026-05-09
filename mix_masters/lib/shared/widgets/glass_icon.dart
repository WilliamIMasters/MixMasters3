import 'package:flutter/material.dart';
import '../../core/theme/colors.dart';

/// Glass-silhouette icon drawn with a [CustomPainter].
///
/// Glassware types recognised (case-insensitive, spaces and & stripped):
///   coupe (default), rocks / oldfashioned, highball, collins,
///   martini, nicknora, flute, hurricane.
class GlassIcon extends StatelessWidget {
  final String? glassType;
  final Color fillColor;
  final double size;

  const GlassIcon({
    super.key,
    required this.glassType,
    required this.fillColor,
    this.size = 120,
  });

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: size,
      height: size,
      child: CustomPaint(
        painter: GlassPainter(glassType: glassType ?? '', fillColor: fillColor),
      ),
    );
  }
}

/// [CustomPainter] that draws a cocktail glass silhouette on a 100×100 logical
/// viewport, then scales to the canvas size. Fill opacity is 55 % of [fillColor].
class GlassPainter extends CustomPainter {
  final String glassType;
  final Color fillColor;

  const GlassPainter({required this.glassType, required this.fillColor});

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
  bool shouldRepaint(GlassPainter old) =>
      old.glassType != glassType || old.fillColor != fillColor;
}
