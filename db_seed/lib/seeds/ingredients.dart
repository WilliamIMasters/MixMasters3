import 'package:pocketbase/pocketbase.dart';

// ── Internal tree model ───────────────────────────────────────────────────────

class _Node {
  final String name;

  /// Broad ingredient category. Inherited by children if not overridden.
  final String? category;

  final String? description;
  final List<_Node> children;

  const _Node(
    this.name, {
    this.category,
    this.description,
    this.children = const [],
  });
}

// ── Ingredient tree ───────────────────────────────────────────────────────────
//
// Structure: root categories → style/type nodes → specific items (leaves).
// Intermediate nodes are intentionally included so that "search for Whiskey"
// returns all bourbon, rye, scotch etc. via the parent_id hierarchy.

const _tree = [
  // ── Spirits ───────────────────────────────────────────────────────────────
  _Node('Spirits', category: 'spirit', children: [
    _Node('Whiskey', children: [
      _Node('Bourbon', children: [
        _Node('Buffalo Trace'),
        _Node('Maker\'s Mark'),
        _Node('Bulleit Bourbon'),
        _Node('Woodford Reserve'),
        _Node('Wild Turkey 101'),
        _Node('Four Roses Small Batch'),
        _Node('Knob Creek'),
      ]),
      _Node('Rye Whiskey', children: [
        _Node('Bulleit Rye'),
        _Node('Rittenhouse Rye'),
        _Node('Sazerac Rye'),
        _Node('WhistlePig 10 Year'),
      ]),
      _Node('Scotch Whisky', children: [
        _Node('Single Malt Scotch', children: [
          _Node('Glenfiddich 12'),
          _Node('Laphroaig 10'),
          _Node('Macallan 12'),
          _Node('Balvenie DoubleWood 12'),
          _Node('Oban 14'),
          _Node('Glenlivet 12'),
        ]),
        _Node('Blended Scotch', children: [
          _Node('Johnnie Walker Black Label'),
          _Node('Monkey Shoulder'),
          _Node('Chivas Regal 12'),
        ]),
      ]),
      _Node('Irish Whiskey', children: [
        _Node('Jameson'),
        _Node('Redbreast 12'),
        _Node('Tullamore D.E.W.'),
        _Node('Green Spot'),
      ]),
      _Node('Japanese Whisky', children: [
        _Node('Suntory Toki'),
        _Node('Nikka From The Barrel'),
        _Node('Yamazaki 12'),
        _Node('Hakushu 12'),
      ]),
      _Node('American Single Malt', children: [
        _Node('Westward Whiskey'),
      ]),
    ]),

    _Node('Gin', children: [
      _Node('London Dry Gin', children: [
        _Node('Tanqueray London Dry'),
        _Node('Beefeater London Dry'),
        _Node('Gordon\'s Dry Gin'),
        _Node('Bombay Sapphire'),
      ]),
      _Node('Contemporary Gin', children: [
        _Node('Hendrick\'s Gin'),
        _Node('The Botanist Islay Dry Gin'),
        _Node('Monkey 47'),
        _Node('Roku Gin'),
      ]),
      _Node('Old Tom Gin', children: [
        _Node('Hayman\'s Old Tom'),
      ]),
      _Node('Navy Strength Gin', children: [
        _Node('Perry\'s Tot Navy Strength'),
        _Node('Tanqueray Old Tom'),
      ]),
    ]),

    _Node('Vodka', children: [
      _Node('Grey Goose'),
      _Node('Ketel One'),
      _Node('Absolut'),
      _Node('Belvedere'),
      _Node('Tito\'s Handmade Vodka'),
      _Node('Stolichnaya'),
    ]),

    _Node('Rum', children: [
      _Node('White Rum', children: [
        _Node('Bacardi Carta Blanca'),
        _Node('Havana Club 3 Año'),
        _Node('Mount Gay Silver'),
      ]),
      _Node('Dark Rum', children: [
        _Node('Goslings Black Seal'),
        _Node('The Kraken Black Spiced'),
        _Node('Myers\'s Original Dark'),
      ]),
      _Node('Aged Rum', children: [
        _Node('Mount Gay XO'),
        _Node('Appleton Estate 12 Year'),
        _Node('Havana Club 7 Año'),
        _Node('Ron Zacapa 23'),
        _Node('Diplomatico Reserva Exclusiva'),
      ]),
      _Node('Rhum Agricole', children: [
        _Node('Rhum J.M V.S.O.P'),
        _Node('Clement VSOP'),
      ]),
      _Node('Overproof Rum', children: [
        _Node('Wray & Nephew Overproof'),
        _Node('Plantation OFTD'),
      ]),
    ]),

    _Node('Tequila', children: [
      _Node('Blanco Tequila', children: [
        _Node('Espolón Blanco'),
        _Node('Patrón Silver'),
        _Node('Olmeca Altos Plata'),
        _Node('Casa Noble Crystal'),
      ]),
      _Node('Reposado Tequila', children: [
        _Node('Espolón Reposado'),
        _Node('Patrón Reposado'),
        _Node('El Jimador Reposado'),
      ]),
      _Node('Añejo Tequila', children: [
        _Node('Patrón Añejo'),
        _Node('Don Julio Añejo'),
        _Node('Casa Noble Añejo'),
      ]),
    ]),

    _Node('Mezcal', children: [
      _Node('Del Maguey Vida'),
      _Node('Ilegal Joven'),
      _Node('Banhez Ensemble'),
      _Node('Montelobos Mezcal'),
    ]),

    _Node('Cognac & Brandy', children: [
      _Node('Cognac', children: [
        _Node('Hennessy VS'),
        _Node('Rémy Martin VSOP'),
        _Node('Courvoisier VS'),
        _Node('Hennessy XO'),
        _Node('Pierre Ferrand Ambre'),
      ]),
      _Node('Armagnac', children: [
        _Node('Dartigalongue VSOP'),
      ]),
      _Node('Calvados', children: [
        _Node('Boulard Grand Solage'),
        _Node('Père Magloire VSOP'),
      ]),
      _Node('American Brandy', children: [
        _Node('Paul Masson VSOP'),
        _Node('E&J VS Brandy'),
      ]),
    ]),

    _Node('Pisco', children: [
      _Node('Pisco Portón'),
      _Node('Encanto Pisco'),
      _Node('Capel Premium Pisco'),
    ]),
  ]),

  // ── Liqueurs ──────────────────────────────────────────────────────────────
  _Node('Liqueurs', category: 'liqueur', children: [
    _Node('Orange Liqueur', children: [
      _Node('Cointreau'),
      _Node('Grand Marnier'),
      _Node('Triple Sec'),
      _Node('Blue Curaçao'),
      _Node('Mandarine Napoléon'),
    ]),
    _Node('Coffee Liqueur', children: [
      _Node('Kahlúa'),
      _Node('Tia Maria'),
      _Node('Mr Black Cold Brew'),
    ]),
    _Node('Herbal & Botanical Liqueur', children: [
      _Node('Chartreuse Verte'),
      _Node('Chartreuse Jaune'),
      _Node('Bénédictine'),
      _Node('Drambuie'),
      _Node('Galliano L\'Autentico'),
      _Node('Génépy des Alpes'),
    ]),
    _Node('Elderflower Liqueur', children: [
      _Node('St-Germain'),
    ]),
    _Node('Nut & Kernel Liqueur', children: [
      _Node('Disaronno Amaretto'),
      _Node('Frangelico'),
      _Node('Lazzaroni Amaretto'),
    ]),
    _Node('Berry Liqueur', children: [
      _Node('Crème de Cassis'),
      _Node('Chambord'),
      _Node('Crème de Mûre'),
    ]),
    _Node('Sloe Gin', children: [
      _Node('Plymouth Sloe Gin'),
      _Node('Hayman\'s Sloe Gin'),
    ]),
    _Node('Cherry Liqueur', children: [
      _Node('Luxardo Maraschino'),
      _Node('Cherry Heering'),
    ]),
    _Node('Cream Liqueur', children: [
      _Node('Baileys Irish Cream'),
    ]),
    _Node('Ginger Liqueur', children: [
      _Node('Domaine de Canton'),
    ]),
    _Node('Peach & Apricot Liqueur', children: [
      _Node('Crème de Pêche'),
      _Node('Archers Peach Schnapps'),
      _Node('Rothman & Winter Orchard Apricot'),
    ]),
    _Node('Limoncello', children: [
      _Node('Luxardo Limoncello'),
    ]),
    _Node('Anise Liqueur', children: [
      _Node('Ricard Pastis'),
      _Node('Pernod Anise'),
      _Node('Sambuca'),
    ]),
    _Node('Violet Liqueur', children: [
      _Node('Crème de Violette'),
      _Node('Giffard Parfait Amour'),
    ]),
  ]),

  // ── Vermouth & Aperitifs ──────────────────────────────────────────────────
  _Node('Vermouth & Aperitifs', category: 'vermouth', children: [
    _Node('Dry Vermouth', children: [
      _Node('Noilly Prat Extra Dry'),
      _Node('Dolin Dry Vermouth'),
      _Node('Martini Extra Dry'),
    ]),
    _Node('Sweet Vermouth', children: [
      _Node('Carpano Antica Formula'),
      _Node('Martini Rosso'),
      _Node('Cinzano Rosso'),
      _Node('Dolin Rouge'),
    ]),
    _Node('Blanc Vermouth', children: [
      _Node('Dolin Blanc'),
      _Node('Martini Bianco'),
    ]),
    _Node('Campari'),
    _Node('Aperol'),
    _Node('Lillet Blanc'),
    _Node('Lillet Rosé'),
    _Node('Cocchi Americano'),
    _Node('Cynar'),
    _Node('Amaro', children: [
      _Node('Amaro Montenegro'),
      _Node('Averna Amaro'),
      _Node('Nonino Quintessentia'),
      _Node('Fernet-Branca'),
      _Node('Ramazzotti'),
      _Node('Campari Bitter'),
    ]),
    _Node('Sherry', children: [
      _Node('Fino Sherry'),
      _Node('Amontillado Sherry'),
      _Node('Oloroso Sherry'),
      _Node('Pedro Ximénez Sherry'),
    ]),
    _Node('Port', children: [
      _Node('Tawny Port'),
      _Node('Ruby Port'),
    ]),
  ]),

  // ── Juice & Fresh ─────────────────────────────────────────────────────────
  _Node('Juice & Fresh', category: 'juice', children: [
    _Node('Citrus Juice', children: [
      _Node('Fresh Lemon Juice'),
      _Node('Fresh Lime Juice'),
      _Node('Fresh Orange Juice'),
      _Node('Fresh Grapefruit Juice'),
      _Node('Blood Orange Juice'),
      _Node('Yuzu Juice'),
    ]),
    _Node('Pineapple Juice'),
    _Node('Cranberry Juice'),
    _Node('Tomato Juice'),
    _Node('Apple Juice'),
    _Node('Passion Fruit Juice'),
    _Node('Mango Juice'),
    _Node('Pomegranate Juice'),
    _Node('Watermelon Juice'),
    _Node('Coconut Water'),
    _Node('Cucumber Juice'),
  ]),

  // ── Sweeteners & Syrups ───────────────────────────────────────────────────
  _Node('Sweeteners & Syrups', category: 'syrup', children: [
    _Node('Simple Syrup'),
    _Node('Rich Simple Syrup',
        description: '2:1 sugar to water ratio'),
    _Node('Demerara Syrup'),
    _Node('Honey Syrup'),
    _Node('Agave Syrup'),
    _Node('Grenadine'),
    _Node('Orgeat'),
    _Node('Falernum'),
    _Node('Ginger Syrup'),
    _Node('Passion Fruit Syrup'),
    _Node('Raspberry Syrup'),
    _Node('Vanilla Syrup'),
    _Node('Cinnamon Syrup'),
    _Node('Lavender Syrup'),
    _Node('Elderflower Cordial'),
    _Node('Rose Syrup'),
    _Node('Tamarind Syrup'),
  ]),

  // ── Carbonated Mixers ─────────────────────────────────────────────────────
  _Node('Carbonated Mixers', category: 'mixer', children: [
    _Node('Soda Water'),
    _Node('Tonic Water', children: [
      _Node('Fever-Tree Indian Tonic Water'),
      _Node('Fever-Tree Mediterranean Tonic'),
      _Node('London Essence Tonic'),
    ]),
    _Node('Ginger Beer', children: [
      _Node('Fever-Tree Ginger Beer'),
      _Node('Bundaberg Ginger Beer'),
      _Node('Fentimans Ginger Beer'),
    ]),
    _Node('Ginger Ale', children: [
      _Node('Canada Dry Ginger Ale'),
      _Node('Fever-Tree Ginger Ale'),
    ]),
    _Node('Cola', children: [
      _Node('Coca-Cola'),
      _Node('Diet Coke'),
    ]),
    _Node('Lemon-Lime Soda', children: [
      _Node('Sprite'),
      _Node('7-Up'),
    ]),
  ]),

  // ── Sparkling Wine ────────────────────────────────────────────────────────
  _Node('Sparkling Wine', category: 'wine', children: [
    _Node('Champagne'),
    _Node('Prosecco'),
    _Node('Cava'),
    _Node('Crémant'),
  ]),

  // ── Bitters ───────────────────────────────────────────────────────────────
  _Node('Bitters', category: 'bitter', children: [
    _Node('Aromatic Bitters', children: [
      _Node('Angostura Bitters'),
      _Node('Peychaud\'s Bitters'),
      _Node('Fee Brothers Old Fashioned'),
    ]),
    _Node('Orange Bitters', children: [
      _Node('Regan\'s Orange Bitters No. 6'),
      _Node('Angostura Orange Bitters'),
      _Node('Feebros Orange Bitters'),
    ]),
    _Node('Chocolate & Mole Bitters', children: [
      _Node('Bittermens Xocolatl Mole Bitters'),
    ]),
    _Node('Grapefruit Bitters', children: [
      _Node('Bittermens Hopped Grapefruit Bitters'),
    ]),
    _Node('Celery Bitters', children: [
      _Node('The Bitter Truth Celery Bitters'),
    ]),
    _Node('Cardamom Bitters', children: [
      _Node('Scrappy\'s Cardamom Bitters'),
    ]),
    _Node('Lavender Bitters', children: [
      _Node('Scrappy\'s Lavender Bitters'),
    ]),
    _Node('Walnut Bitters', children: [
      _Node('Fee Brothers Walnut Bitters'),
    ]),
  ]),

  // ── Dairy & Eggs ─────────────────────────────────────────────────────────
  _Node('Dairy & Eggs', category: 'dairy', children: [
    _Node('Heavy Cream'),
    _Node('Whole Milk'),
    _Node('Half & Half'),
    _Node('Egg White'),
    _Node('Whole Egg'),
    _Node('Egg Yolk'),
    _Node('Aquafaba', description: 'Vegan egg white substitute (chickpea brine)'),
    _Node('Coconut Cream'),
    _Node('Coconut Milk'),
    _Node('Condensed Milk'),
    _Node('Butter'),
  ]),

  // ── Garnishes ─────────────────────────────────────────────────────────────
  _Node('Garnishes', category: 'garnish', children: [
    _Node('Citrus Garnish', children: [
      _Node('Lemon Twist'),
      _Node('Orange Twist'),
      _Node('Grapefruit Twist'),
      _Node('Lime Wedge'),
      _Node('Lemon Wedge'),
      _Node('Orange Wedge'),
      _Node('Orange Wheel'),
      _Node('Lemon Wheel'),
      _Node('Dehydrated Lemon Wheel'),
      _Node('Dehydrated Orange Wheel'),
    ]),
    _Node('Olives', children: [
      _Node('Green Olive'),
      _Node('Castelvetrano Olive'),
      _Node('Blue Cheese Stuffed Olive'),
    ]),
    _Node('Cherries', children: [
      _Node('Maraschino Cherry'),
      _Node('Luxardo Cherry'),
      _Node('Brandied Cherry'),
    ]),
    _Node('Fresh Herbs', children: [
      _Node('Mint Sprig'),
      _Node('Basil Leaf'),
      _Node('Rosemary Sprig'),
      _Node('Thyme Sprig'),
    ]),
    _Node('Other Garnishes', children: [
      _Node('Cocktail Onion'),
      _Node('Cucumber Slice'),
      _Node('Celery Stalk'),
      _Node('Salt Rim'),
      _Node('Sugar Rim'),
      _Node('Smoked Salt Rim'),
      _Node('Tajín Rim'),
      _Node('Edible Flower'),
      _Node('Grated Nutmeg'),
      _Node('Cinnamon Stick'),
    ]),
  ]),
];

// ── Seeder ────────────────────────────────────────────────────────────────────

/// Seeds the `ingredients` collection with the full base ingredient tree.
///
/// Pass [force] to delete all existing ingredients before inserting.
/// Without [force], the function aborts if any ingredients already exist.
Future<void> seedIngredients(PocketBase pb, {bool force = false}) async {
  final existing =
      await pb.collection('ingredients').getList(perPage: 1);

  if (existing.totalItems > 0) {
    if (!force) {
      print(
        '\n  ⚠  The ingredients collection already contains '
        '${existing.totalItems} record(s).\n'
        '     Run with --force to delete existing records and re-seed.',
      );
      return;
    }
    print('\n  Deleting ${existing.totalItems} existing ingredient(s)...');
    final all = await pb.collection('ingredients').getFullList();
    for (final r in all) {
      await pb.collection('ingredients').delete(r.id);
    }
    print('  Done.\n');
  }

  var inserted = 0;
  print('  Seeding base ingredients...\n');
  await _insertTree(pb, _tree, depth: 0, onInsert: () => inserted++);
  print('\n  ✓ Inserted $inserted ingredients.\n');
}

Future<void> _insertTree(
  PocketBase pb,
  List<_Node> nodes, {
  String? parentId,
  String? inheritedCategory,
  required int depth,
  required void Function() onInsert,
}) async {
  final indent = '  ' * (depth + 1);
  for (final node in nodes) {
    final category = node.category ?? inheritedCategory;
    final record = await pb.collection('ingredients').create(body: {
      'name': node.name,
      if (parentId != null) 'parent_id': parentId,
      if (category != null) 'category': category,
      if (node.description != null) 'description': node.description,
    });
    onInsert();
    final childCount = node.children.length;
    final childLabel = childCount > 0 ? '  ($childCount sub-items)' : '';
    print('$indent✓ ${node.name}$childLabel');

    if (node.children.isNotEmpty) {
      await _insertTree(
        pb,
        node.children,
        parentId: record.id,
        inheritedCategory: category,
        depth: depth + 1,
        onInsert: onInsert,
      );
    }
  }
}
