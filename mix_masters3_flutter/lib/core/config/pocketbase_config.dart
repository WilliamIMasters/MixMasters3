class PocketBaseConfig {
  static const String baseUrl = 'http://127.0.0.1:8090';
  static const String usersCollection = 'users';
  static const String authCollection = usersCollection;
  static const String ingredientsCollection = 'ingredients';
  static const String cocktailsCollection = 'cocktails';
  static const String organizationsCollection = 'organizations';
  static const String membershipsCollection = 'memberships';
  static const String invitesCollection = 'invites';
  static const String menusCollection = 'menus';

  static const String cocktailOwnerField = 'owner';
  static const String ingredientParentField = 'parentIngredient';
  static const String organizationOwnerField = 'owner';
  static const String organizationDescriptionField = 'description';
  static const String membershipOrganizationField = 'organization';
  static const String membershipUserField = 'member';
  static const String membershipRolesField = 'roles';
  static const String membershipJoinedAtField = 'joinedAt';
  static const String inviteOrganizationField = 'organization';
  static const String inviteEmailField = 'invitedEmail';
  static const String inviteStatusField = 'status';
  static const String menuOrganizationField = 'organization';
}
