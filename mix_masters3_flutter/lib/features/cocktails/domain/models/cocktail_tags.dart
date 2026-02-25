abstract final class CocktailTags {
  static const String classic = 'classic';
  static const String signature = 'signature';
  static const String seasonal = 'seasonal';
  static const String shaken = 'shaken';
  static const String stirred = 'stirred';
  static const String spiritForward = 'spirit_forward';
  static const String citrusForward = 'citrus_forward';
  static const String refreshing = 'refreshing';
  static const String lowAbv = 'low_abv';
  static const String nonAlcoholic = 'non_alcoholic';

  static const Set<String> values = {
    classic,
    signature,
    seasonal,
    shaken,
    stirred,
    spiritForward,
    citrusForward,
    refreshing,
    lowAbv,
    nonAlcoholic,
  };

  static bool isValid(String tag) => values.contains(tag);
}
