class PocketBaseConfig {
  static const String baseUrl = 'http://127.0.0.1:8090';
  static const String usersCollection = 'users';
  static const String authCollection = usersCollection;
  static const String ingredientsCollection = 'ingredients';
  static const String cocktailsCollection = 'cocktails';

  static const String cocktailOwnerField = 'owner';
  static const String ingredientParentField = 'parentIngredient';
}
