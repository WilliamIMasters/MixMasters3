import 'dart:io';

class SeederConfig {
  SeederConfig({
    required this.baseUrl,
    required this.superuserEmail,
    required this.superuserPassword,
    required this.usersCollection,
    required this.ingredientsCollection,
    required this.cocktailsCollection,
    required this.ownerField,
    required this.ingredientParentField,
    required this.sysUserEmail,
    required this.sysUserPassword,
    required this.sysUserName,
  });

  factory SeederConfig.fromEnvironment() {
    return SeederConfig(
      baseUrl: _env('PB_URL', fallback: 'http://127.0.0.1:8090'),
      superuserEmail: _env('PB_SUPERUSER_EMAIL'),
      superuserPassword: _env('PB_SUPERUSER_PASSWORD'),
      usersCollection: _env('PB_USERS_COLLECTION', fallback: 'users'),
      ingredientsCollection: _env(
        'PB_INGREDIENTS_COLLECTION',
        fallback: 'ingredients',
      ),
      cocktailsCollection: _env(
        'PB_COCKTAILS_COLLECTION',
        fallback: 'cocktails',
      ),
      ownerField: _env('PB_OWNER_FIELD', fallback: 'owner'),
      ingredientParentField: _env(
        'PB_INGREDIENT_PARENT_FIELD',
        fallback: 'parentIngredient',
      ),
      sysUserEmail: _env('PB_SYS_USER_EMAIL', fallback: 'a@b.c'),
      sysUserPassword: _env('PB_SYS_USER_PASSWORD', fallback: 'Manager1'),
      sysUserName: _env('PB_SYS_USER_NAME', fallback: 'sys'),
    );
  }

  final String baseUrl;
  final String superuserEmail;
  final String superuserPassword;
  final String usersCollection;
  final String ingredientsCollection;
  final String cocktailsCollection;
  final String ownerField;
  final String ingredientParentField;
  final String sysUserEmail;
  final String sysUserPassword;
  final String sysUserName;
}

String _env(String name, {String fallback = ''}) {
  final value = Platform.environment[name];
  if (value == null || value.trim().isEmpty) return fallback;
  return value.trim();
}

class IngredientSeed {
  const IngredientSeed(this.name, {this.parentName});
  final String name;
  final String? parentName;
}

class CocktailIngredientLineSeed {
  const CocktailIngredientLineSeed({
    required this.qty,
    required this.unit,
    required this.ingredientName,
  });

  final String qty;
  final String unit;
  final String ingredientName;
}

class CocktailSeed {
  const CocktailSeed({
    required this.name,
    required this.description,
    required this.method,
    required this.glassware,
    required this.ice,
    required this.garnish,
    required this.prepNotes,
    required this.tags,
    required this.ingredientLines,
  });

  final String name;
  final String description;
  final String method;
  final String glassware;
  final String ice;
  final String garnish;
  final String prepNotes;
  final List<String> tags;
  final List<CocktailIngredientLineSeed> ingredientLines;
}

const seedIngredients = <IngredientSeed>[
  IngredientSeed('Spirit'),
  IngredientSeed('Whiskey', parentName: 'Spirit'),
  IngredientSeed('Bourbon', parentName: 'Whiskey'),
  IngredientSeed('Rye Whiskey', parentName: 'Whiskey'),
  IngredientSeed('Scotch', parentName: 'Whiskey'),
  IngredientSeed('Irish Whiskey', parentName: 'Whiskey'),
  IngredientSeed('Tennessee Whiskey', parentName: 'Whiskey'),
  IngredientSeed('Rum', parentName: 'Spirit'),
  IngredientSeed('White Rum', parentName: 'Rum'),
  IngredientSeed('Dark Rum', parentName: 'Rum'),
  IngredientSeed('Aged Rum', parentName: 'Rum'),
  IngredientSeed('Overproof Rum', parentName: 'Rum'),
  IngredientSeed('Tequila', parentName: 'Spirit'),
  IngredientSeed('Blanco Tequila', parentName: 'Tequila'),
  IngredientSeed('Reposado Tequila', parentName: 'Tequila'),
  IngredientSeed('Anejo Tequila', parentName: 'Tequila'),
  IngredientSeed('Mezcal', parentName: 'Spirit'),
  IngredientSeed('Gin', parentName: 'Spirit'),
  IngredientSeed('London Dry Gin', parentName: 'Gin'),
  IngredientSeed('Plymouth Gin', parentName: 'Gin'),
  IngredientSeed('Old Tom Gin', parentName: 'Gin'),
  IngredientSeed('Vodka', parentName: 'Spirit'),
  IngredientSeed('Brandy', parentName: 'Spirit'),
  IngredientSeed('Cognac', parentName: 'Brandy'),
  IngredientSeed('Pisco', parentName: 'Brandy'),
  IngredientSeed('Liqueur'),
  IngredientSeed('Orange Liqueur', parentName: 'Liqueur'),
  IngredientSeed('Triple Sec', parentName: 'Orange Liqueur'),
  IngredientSeed('Curacao', parentName: 'Orange Liqueur'),
  IngredientSeed('Maraschino Liqueur', parentName: 'Liqueur'),
  IngredientSeed('Coffee Liqueur', parentName: 'Liqueur'),
  IngredientSeed('Elderflower Liqueur', parentName: 'Liqueur'),
  IngredientSeed('Fortified Wine'),
  IngredientSeed('Sweet Vermouth', parentName: 'Fortified Wine'),
  IngredientSeed('Dry Vermouth', parentName: 'Fortified Wine'),
  IngredientSeed('Amaro'),
  IngredientSeed('Campari', parentName: 'Amaro'),
  IngredientSeed('Aperol', parentName: 'Amaro'),
  IngredientSeed('Fernet Branca', parentName: 'Amaro'),
  IngredientSeed('Bitters'),
  IngredientSeed('Angostura Bitters', parentName: 'Bitters'),
  IngredientSeed('Orange Bitters', parentName: 'Bitters'),
  IngredientSeed('Peychauds Bitters', parentName: 'Bitters'),
  IngredientSeed('Citrus'),
  IngredientSeed('Lemon', parentName: 'Citrus'),
  IngredientSeed('Lime', parentName: 'Citrus'),
  IngredientSeed('Orange', parentName: 'Citrus'),
  IngredientSeed('Grapefruit', parentName: 'Citrus'),
  IngredientSeed('Juice'),
  IngredientSeed('Lemon Juice', parentName: 'Juice'),
  IngredientSeed('Lime Juice', parentName: 'Juice'),
  IngredientSeed('Orange Juice', parentName: 'Juice'),
  IngredientSeed('Pineapple Juice', parentName: 'Juice'),
  IngredientSeed('Cranberry Juice', parentName: 'Juice'),
  IngredientSeed('Tomato Juice', parentName: 'Juice'),
  IngredientSeed('Syrup'),
  IngredientSeed('Simple Syrup', parentName: 'Syrup'),
  IngredientSeed('Demerara Syrup', parentName: 'Syrup'),
  IngredientSeed('Honey Syrup', parentName: 'Syrup'),
  IngredientSeed('Maple Syrup', parentName: 'Syrup'),
  IngredientSeed('Grenadine', parentName: 'Syrup'),
  IngredientSeed('Orgeat', parentName: 'Syrup'),
  IngredientSeed('Sweetener'),
  IngredientSeed('Sugar Cube', parentName: 'Sweetener'),
  IngredientSeed('Agave Nectar', parentName: 'Sweetener'),
  IngredientSeed('Soda'),
  IngredientSeed('Soda Water', parentName: 'Soda'),
  IngredientSeed('Tonic Water', parentName: 'Soda'),
  IngredientSeed('Ginger Beer', parentName: 'Soda'),
  IngredientSeed('Ginger Ale', parentName: 'Soda'),
  IngredientSeed('Cola', parentName: 'Soda'),
  IngredientSeed('Wine'),
  IngredientSeed('Sparkling Wine', parentName: 'Wine'),
  IngredientSeed('Red Wine', parentName: 'Wine'),
  IngredientSeed('Beer'),
  IngredientSeed('Lager', parentName: 'Beer'),
  IngredientSeed('Stout', parentName: 'Beer'),
  IngredientSeed('Dairy'),
  IngredientSeed('Cream', parentName: 'Dairy'),
  IngredientSeed('Milk', parentName: 'Dairy'),
  IngredientSeed('Egg'),
  IngredientSeed('Egg White', parentName: 'Egg'),
  IngredientSeed('Herb'),
  IngredientSeed('Mint', parentName: 'Herb'),
  IngredientSeed('Basil', parentName: 'Herb'),
  IngredientSeed('Rosemary', parentName: 'Herb'),
  IngredientSeed('Spice'),
  IngredientSeed('Cinnamon', parentName: 'Spice'),
  IngredientSeed('Nutmeg', parentName: 'Spice'),
  IngredientSeed('Fruit'),
  IngredientSeed('Pineapple', parentName: 'Fruit'),
  IngredientSeed('Cherry', parentName: 'Fruit'),
  IngredientSeed('Olive', parentName: 'Fruit'),
  IngredientSeed('Coconut', parentName: 'Fruit'),
  IngredientSeed('Garnish'),
  IngredientSeed('Lemon Twist', parentName: 'Garnish'),
  IngredientSeed('Orange Twist', parentName: 'Garnish'),
  IngredientSeed('Lime Wheel', parentName: 'Garnish'),
  IngredientSeed('Mint Sprig', parentName: 'Garnish'),
  IngredientSeed('Cherry Garnish', parentName: 'Garnish'),
  IngredientSeed('Olive Garnish', parentName: 'Garnish'),
  IngredientSeed('Ice'),
  IngredientSeed('Cubed Ice', parentName: 'Ice'),
  IngredientSeed('Crushed Ice', parentName: 'Ice'),
  IngredientSeed('Large Ice Cube', parentName: 'Ice'),
  IngredientSeed('Absinthe'),
  IngredientSeed('Green Chartreuse', parentName: 'Liqueur'),
  IngredientSeed('Averna', parentName: 'Amaro'),
  IngredientSeed('Falernum', parentName: 'Liqueur'),
  IngredientSeed('Amaretto', parentName: 'Liqueur'),
  IngredientSeed('Cointreau', parentName: 'Orange Liqueur'),
  IngredientSeed('Jack Daniels', parentName: 'Whiskey'),
];

const seedCocktails = <CocktailSeed>[
  CocktailSeed(
    name: 'Moist Martini',
    description: 'Vodka and falernum unite in a smooth, subtly spiced twist on a classic martini.',
    method: 'Stir with ice and strain into chilled martini glass.',
    glassware: 'Martini',
    ice: 'None',
    garnish: 'Lemon Twist',
    prepNotes: 'Express lemon oils over drink and discard or drop peel.',
    tags: ['classic', 'stirred', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Vodka',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Falernum',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Old Fashioned',
    description: 'Spirit-forward whiskey classic with bitters and sugar.',
    method: 'Stir with ice, strain over fresh large cube in a rocks glass.',
    glassware: 'Rocks',
    ice: 'Large Ice Cube',
    garnish: 'Orange Twist',
    prepNotes: 'Express orange oils over drink and discard or drop peel.',
    tags: ['classic', 'stirred', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Bourbon',
      ),
      CocktailIngredientLineSeed(
        qty: '0.25',
        unit: 'oz',
        ingredientName: 'Demerara Syrup',
      ),
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'dash',
        ingredientName: 'Angostura Bitters',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Manhattan',
    description: 'Whiskey and vermouth stirred cocktail.',
    method: 'Stir with ice and strain into chilled coupe.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Cherry Garnish',
    prepNotes: 'Use rye for a drier profile.',
    tags: ['classic', 'stirred', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Rye Whiskey',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Sweet Vermouth',
      ),
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'dash',
        ingredientName: 'Angostura Bitters',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Negroni',
    description: 'Equal parts gin, Campari, and sweet vermouth.',
    method: 'Stir with ice and strain over fresh ice.',
    glassware: 'Rocks',
    ice: 'Large Ice Cube',
    garnish: 'Orange Twist',
    prepNotes: 'Build equal parts for easy scaling.',
    tags: ['classic', 'stirred', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(qty: '1', unit: 'oz', ingredientName: 'Gin'),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Campari',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Sweet Vermouth',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Daiquiri',
    description: 'Simple rum sour.',
    method: 'Shake with ice and double strain.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Lime Wheel',
    prepNotes: 'Balance sweetness by lime acidity.',
    tags: ['classic', 'shaken', 'citrus_forward', 'refreshing'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'White Rum',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lime Juice',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Simple Syrup',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Margarita',
    description: 'Tequila sour with orange liqueur.',
    method: 'Shake with ice and strain into chilled glass.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Lime Wheel',
    prepNotes: 'Optionally rim half the glass with salt.',
    tags: ['classic', 'shaken', 'citrus_forward', 'refreshing'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Blanco Tequila',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Cointreau',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lime Juice',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Martini',
    description: 'Gin and dry vermouth served up.',
    method: 'Stir with ice and strain into chilled martini glass.',
    glassware: 'Martini',
    ice: 'None',
    garnish: 'Olive Garnish',
    prepNotes: 'Adjust vermouth ratio to guest preference.',
    tags: ['classic', 'stirred', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2.5',
        unit: 'oz',
        ingredientName: 'London Dry Gin',
      ),
      CocktailIngredientLineSeed(
        qty: '0.5',
        unit: 'oz',
        ingredientName: 'Dry Vermouth',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'dash',
        ingredientName: 'Orange Bitters',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Whiskey Sour',
    description: 'Balanced whiskey sour with citrus and sweetener.',
    method: 'Shake all ingredients hard and strain over fresh ice.',
    glassware: 'Rocks',
    ice: 'Cubed Ice',
    garnish: 'Orange Twist',
    prepNotes: 'Dry shake first if adding egg white.',
    tags: ['classic', 'shaken', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Bourbon',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lemon Juice',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Simple Syrup',
      ),
      CocktailIngredientLineSeed(
        qty: '0.5',
        unit: 'oz',
        ingredientName: 'Egg White',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Tom Collins',
    description: 'Tall and refreshing gin highball.',
    method: 'Shake first three ingredients, strain over ice, top soda.',
    glassware: 'Collins',
    ice: 'Cubed Ice',
    garnish: 'Lemon Twist',
    prepNotes: 'Top with fresh soda just before serving.',
    tags: ['classic', 'refreshing', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'London Dry Gin',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Lemon Juice',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Simple Syrup',
      ),
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Soda Water',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Mojito',
    description: 'Minty rum highball.',
    method: 'Lightly muddle mint, add ingredients, churn with crushed ice.',
    glassware: 'Highball',
    ice: 'Crushed Ice',
    garnish: 'Mint Sprig',
    prepNotes: 'Do not over-muddle mint to avoid bitterness.',
    tags: ['classic', 'refreshing', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'White Rum',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lime Juice',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Simple Syrup',
      ),
      CocktailIngredientLineSeed(
        qty: '8',
        unit: 'leaf',
        ingredientName: 'Mint',
      ),
      CocktailIngredientLineSeed(
        qty: '1.5',
        unit: 'oz',
        ingredientName: 'Soda Water',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Espresso Martini',
    description: 'Vodka and coffee liqueur modern classic.',
    method: 'Shake very hard with ice and fine strain.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Coffee Beans',
    prepNotes: 'Use freshly pulled, cooled espresso.',
    tags: ['signature', 'shaken', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '1.5',
        unit: 'oz',
        ingredientName: 'Vodka',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Coffee Liqueur',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Simple Syrup',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Sidecar',
    description: 'Brandy sour with orange liqueur.',
    method: 'Shake with ice and strain up.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Orange Twist',
    prepNotes: 'Sugar rim optional.',
    tags: ['classic', 'shaken', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Cognac',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Cointreau',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lemon Juice',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Boulevardier',
    description: 'Whiskey cousin of the Negroni.',
    method: 'Stir with ice and strain over large cube.',
    glassware: 'Rocks',
    ice: 'Large Ice Cube',
    garnish: 'Orange Twist',
    prepNotes: 'A richer profile with bourbon; drier with rye.',
    tags: ['classic', 'stirred', 'spirit_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '1.5',
        unit: 'oz',
        ingredientName: 'Bourbon',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Campari',
      ),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Sweet Vermouth',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Last Word',
    description: 'Equal-parts chartreuse classic.',
    method: 'Shake with ice and strain up.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Cherry Garnish',
    prepNotes: 'Precision in equal-parts build is key.',
    tags: ['classic', 'shaken', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Gin',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Green Chartreuse',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Maraschino Liqueur',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lime Juice',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Penicillin',
    description: 'Modern smoky scotch sour with ginger and honey.',
    method: 'Shake all but peated scotch, strain over fresh ice, float scotch.',
    glassware: 'Rocks',
    ice: 'Large Ice Cube',
    garnish: 'Candied Ginger',
    prepNotes: 'Use blended scotch in base and peated scotch as float.',
    tags: ['signature', 'shaken', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(
        qty: '2',
        unit: 'oz',
        ingredientName: 'Scotch',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lemon Juice',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Honey Syrup',
      ),
      CocktailIngredientLineSeed(
        qty: '0.25',
        unit: 'oz',
        ingredientName: 'Ginger Beer',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Aviation',
    description: 'Gin sour with maraschino and floral notes.',
    method: 'Shake with ice and strain up.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Cherry Garnish',
    prepNotes: 'Violet liqueur optional depending house spec.',
    tags: ['classic', 'shaken', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(qty: '2', unit: 'oz', ingredientName: 'Gin'),
      CocktailIngredientLineSeed(
        qty: '0.5',
        unit: 'oz',
        ingredientName: 'Maraschino Liqueur',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Lemon Juice',
      ),
    ],
  ),
  CocktailSeed(
    name: 'Pisco Sour',
    description: 'South American brandy sour with silky texture.',
    method: 'Dry shake then shake with ice and fine strain.',
    glassware: 'Coupe',
    ice: 'None',
    garnish: 'Angostura Bitters',
    prepNotes: 'Dot bitters on foam after pour.',
    tags: ['classic', 'shaken', 'citrus_forward'],
    ingredientLines: [
      CocktailIngredientLineSeed(qty: '2', unit: 'oz', ingredientName: 'Pisco'),
      CocktailIngredientLineSeed(
        qty: '1',
        unit: 'oz',
        ingredientName: 'Lime Juice',
      ),
      CocktailIngredientLineSeed(
        qty: '0.75',
        unit: 'oz',
        ingredientName: 'Simple Syrup',
      ),
      CocktailIngredientLineSeed(
        qty: '0.5',
        unit: 'oz',
        ingredientName: 'Egg White',
      ),
    ],
  ),
];
