// GENERATED CODE - DO NOT MODIFY BY HAND

part of 'cocktail_providers.dart';

// **************************************************************************
// RiverpodGenerator
// **************************************************************************

String _$cocktailRepositoryHash() =>
    r'c3813bc142935e1158596c851a9e95f7e1c9acbe';

/// See also [cocktailRepository].
@ProviderFor(cocktailRepository)
final cocktailRepositoryProvider =
    AutoDisposeProvider<CocktailRepository>.internal(
  cocktailRepository,
  name: r'cocktailRepositoryProvider',
  debugGetCreateSourceHash: const bool.fromEnvironment('dart.vm.product')
      ? null
      : _$cocktailRepositoryHash,
  dependencies: null,
  allTransitiveDependencies: null,
);

typedef CocktailRepositoryRef = AutoDisposeProviderRef<CocktailRepository>;
String _$ingredientRepositoryHash() =>
    r'3887e8714a4c95a48a138bacc7154cff9be42b8c';

/// See also [ingredientRepository].
@ProviderFor(ingredientRepository)
final ingredientRepositoryProvider =
    AutoDisposeProvider<IngredientRepository>.internal(
  ingredientRepository,
  name: r'ingredientRepositoryProvider',
  debugGetCreateSourceHash: const bool.fromEnvironment('dart.vm.product')
      ? null
      : _$ingredientRepositoryHash,
  dependencies: null,
  allTransitiveDependencies: null,
);

typedef IngredientRepositoryRef = AutoDisposeProviderRef<IngredientRepository>;
String _$ingredientSyncHash() => r'6ff2abc092920595f32a1882491f646aa5609d1c';

/// See also [ingredientSync].
@ProviderFor(ingredientSync)
final ingredientSyncProvider = AutoDisposeFutureProvider<void>.internal(
  ingredientSync,
  name: r'ingredientSyncProvider',
  debugGetCreateSourceHash: const bool.fromEnvironment('dart.vm.product')
      ? null
      : _$ingredientSyncHash,
  dependencies: null,
  allTransitiveDependencies: null,
);

typedef IngredientSyncRef = AutoDisposeFutureProviderRef<void>;
String _$cocktailDetailHash() => r'be22f69565110d46b153e866e9ecd74bab2b60cc';

/// Copied from Dart SDK
class _SystemHash {
  _SystemHash._();

  static int combine(int hash, int value) {
    // ignore: parameter_assignments
    hash = 0x1fffffff & (hash + value);
    // ignore: parameter_assignments
    hash = 0x1fffffff & (hash + ((0x0007ffff & hash) << 10));
    return hash ^ (hash >> 6);
  }

  static int finish(int hash) {
    // ignore: parameter_assignments
    hash = 0x1fffffff & (hash + ((0x03ffffff & hash) << 3));
    // ignore: parameter_assignments
    hash = hash ^ (hash >> 11);
    return 0x1fffffff & (hash + ((0x00003fff & hash) << 15));
  }
}

/// See also [cocktailDetail].
@ProviderFor(cocktailDetail)
const cocktailDetailProvider = CocktailDetailFamily();

/// See also [cocktailDetail].
class CocktailDetailFamily extends Family<AsyncValue<Cocktail>> {
  /// See also [cocktailDetail].
  const CocktailDetailFamily();

  /// See also [cocktailDetail].
  CocktailDetailProvider call(
    String id,
  ) {
    return CocktailDetailProvider(
      id,
    );
  }

  @override
  CocktailDetailProvider getProviderOverride(
    covariant CocktailDetailProvider provider,
  ) {
    return call(
      provider.id,
    );
  }

  static const Iterable<ProviderOrFamily>? _dependencies = null;

  @override
  Iterable<ProviderOrFamily>? get dependencies => _dependencies;

  static const Iterable<ProviderOrFamily>? _allTransitiveDependencies = null;

  @override
  Iterable<ProviderOrFamily>? get allTransitiveDependencies =>
      _allTransitiveDependencies;

  @override
  String? get name => r'cocktailDetailProvider';
}

/// See also [cocktailDetail].
class CocktailDetailProvider extends AutoDisposeFutureProvider<Cocktail> {
  /// See also [cocktailDetail].
  CocktailDetailProvider(
    String id,
  ) : this._internal(
          (ref) => cocktailDetail(
            ref as CocktailDetailRef,
            id,
          ),
          from: cocktailDetailProvider,
          name: r'cocktailDetailProvider',
          debugGetCreateSourceHash:
              const bool.fromEnvironment('dart.vm.product')
                  ? null
                  : _$cocktailDetailHash,
          dependencies: CocktailDetailFamily._dependencies,
          allTransitiveDependencies:
              CocktailDetailFamily._allTransitiveDependencies,
          id: id,
        );

  CocktailDetailProvider._internal(
    super._createNotifier, {
    required super.name,
    required super.dependencies,
    required super.allTransitiveDependencies,
    required super.debugGetCreateSourceHash,
    required super.from,
    required this.id,
  }) : super.internal();

  final String id;

  @override
  Override overrideWith(
    FutureOr<Cocktail> Function(CocktailDetailRef provider) create,
  ) {
    return ProviderOverride(
      origin: this,
      override: CocktailDetailProvider._internal(
        (ref) => create(ref as CocktailDetailRef),
        from: from,
        name: null,
        dependencies: null,
        allTransitiveDependencies: null,
        debugGetCreateSourceHash: null,
        id: id,
      ),
    );
  }

  @override
  AutoDisposeFutureProviderElement<Cocktail> createElement() {
    return _CocktailDetailProviderElement(this);
  }

  @override
  bool operator ==(Object other) {
    return other is CocktailDetailProvider && other.id == id;
  }

  @override
  int get hashCode {
    var hash = _SystemHash.combine(0, runtimeType.hashCode);
    hash = _SystemHash.combine(hash, id.hashCode);

    return _SystemHash.finish(hash);
  }
}

mixin CocktailDetailRef on AutoDisposeFutureProviderRef<Cocktail> {
  /// The parameter `id` of this provider.
  String get id;
}

class _CocktailDetailProviderElement
    extends AutoDisposeFutureProviderElement<Cocktail> with CocktailDetailRef {
  _CocktailDetailProviderElement(super.provider);

  @override
  String get id => (origin as CocktailDetailProvider).id;
}

String _$ingredientSearchHash() => r'bba153cc336370a6a109e0da9b0a0c437537ab3a';

/// See also [ingredientSearch].
@ProviderFor(ingredientSearch)
const ingredientSearchProvider = IngredientSearchFamily();

/// See also [ingredientSearch].
class IngredientSearchFamily extends Family<AsyncValue<List<Ingredient>>> {
  /// See also [ingredientSearch].
  const IngredientSearchFamily();

  /// See also [ingredientSearch].
  IngredientSearchProvider call(
    String query,
  ) {
    return IngredientSearchProvider(
      query,
    );
  }

  @override
  IngredientSearchProvider getProviderOverride(
    covariant IngredientSearchProvider provider,
  ) {
    return call(
      provider.query,
    );
  }

  static const Iterable<ProviderOrFamily>? _dependencies = null;

  @override
  Iterable<ProviderOrFamily>? get dependencies => _dependencies;

  static const Iterable<ProviderOrFamily>? _allTransitiveDependencies = null;

  @override
  Iterable<ProviderOrFamily>? get allTransitiveDependencies =>
      _allTransitiveDependencies;

  @override
  String? get name => r'ingredientSearchProvider';
}

/// See also [ingredientSearch].
class IngredientSearchProvider
    extends AutoDisposeFutureProvider<List<Ingredient>> {
  /// See also [ingredientSearch].
  IngredientSearchProvider(
    String query,
  ) : this._internal(
          (ref) => ingredientSearch(
            ref as IngredientSearchRef,
            query,
          ),
          from: ingredientSearchProvider,
          name: r'ingredientSearchProvider',
          debugGetCreateSourceHash:
              const bool.fromEnvironment('dart.vm.product')
                  ? null
                  : _$ingredientSearchHash,
          dependencies: IngredientSearchFamily._dependencies,
          allTransitiveDependencies:
              IngredientSearchFamily._allTransitiveDependencies,
          query: query,
        );

  IngredientSearchProvider._internal(
    super._createNotifier, {
    required super.name,
    required super.dependencies,
    required super.allTransitiveDependencies,
    required super.debugGetCreateSourceHash,
    required super.from,
    required this.query,
  }) : super.internal();

  final String query;

  @override
  Override overrideWith(
    FutureOr<List<Ingredient>> Function(IngredientSearchRef provider) create,
  ) {
    return ProviderOverride(
      origin: this,
      override: IngredientSearchProvider._internal(
        (ref) => create(ref as IngredientSearchRef),
        from: from,
        name: null,
        dependencies: null,
        allTransitiveDependencies: null,
        debugGetCreateSourceHash: null,
        query: query,
      ),
    );
  }

  @override
  AutoDisposeFutureProviderElement<List<Ingredient>> createElement() {
    return _IngredientSearchProviderElement(this);
  }

  @override
  bool operator ==(Object other) {
    return other is IngredientSearchProvider && other.query == query;
  }

  @override
  int get hashCode {
    var hash = _SystemHash.combine(0, runtimeType.hashCode);
    hash = _SystemHash.combine(hash, query.hashCode);

    return _SystemHash.finish(hash);
  }
}

mixin IngredientSearchRef on AutoDisposeFutureProviderRef<List<Ingredient>> {
  /// The parameter `query` of this provider.
  String get query;
}

class _IngredientSearchProviderElement
    extends AutoDisposeFutureProviderElement<List<Ingredient>>
    with IngredientSearchRef {
  _IngredientSearchProviderElement(super.provider);

  @override
  String get query => (origin as IngredientSearchProvider).query;
}

String _$personalCocktailsHash() => r'f0a13df87bd698b413c77b86965c0c430a4511cb';

/// See also [PersonalCocktails].
@ProviderFor(PersonalCocktails)
final personalCocktailsProvider = AutoDisposeAsyncNotifierProvider<
    PersonalCocktails, List<Cocktail>>.internal(
  PersonalCocktails.new,
  name: r'personalCocktailsProvider',
  debugGetCreateSourceHash: const bool.fromEnvironment('dart.vm.product')
      ? null
      : _$personalCocktailsHash,
  dependencies: null,
  allTransitiveDependencies: null,
);

typedef _$PersonalCocktails = AutoDisposeAsyncNotifier<List<Cocktail>>;
String _$ingredientQueryHash() => r'327e311530dae39a50fad842bf0458830fc87858';

/// See also [IngredientQuery].
@ProviderFor(IngredientQuery)
final ingredientQueryProvider =
    AutoDisposeNotifierProvider<IngredientQuery, String>.internal(
  IngredientQuery.new,
  name: r'ingredientQueryProvider',
  debugGetCreateSourceHash: const bool.fromEnvironment('dart.vm.product')
      ? null
      : _$ingredientQueryHash,
  dependencies: null,
  allTransitiveDependencies: null,
);

typedef _$IngredientQuery = AutoDisposeNotifier<String>;
// ignore_for_file: type=lint
// ignore_for_file: subtype_of_sealed_class, invalid_use_of_internal_member, invalid_use_of_visible_for_testing_member
