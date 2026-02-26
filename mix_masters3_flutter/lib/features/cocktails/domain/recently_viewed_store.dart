import 'package:flutter/foundation.dart';

import 'models/cocktail.dart';

class RecentlyViewedStore extends ChangeNotifier {
  RecentlyViewedStore({this.maxItems = 20})
    : assert(maxItems > 0, 'maxItems must be greater than 0');

  final int maxItems;
  final List<Cocktail> _items = [];

  List<Cocktail> get items => List.unmodifiable(_items);

  void add(Cocktail cocktail) {
    final id = cocktail.id?.trim();
    if (id == null || id.isEmpty) return;

    _items.removeWhere((item) => item.id == id);
    _items.insert(0, cocktail);

    if (_items.length > maxItems) {
      _items.removeRange(maxItems, _items.length);
    }

    notifyListeners();
  }
}
