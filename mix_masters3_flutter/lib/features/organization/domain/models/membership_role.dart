abstract final class MembershipRole {
  static const String owner = 'owner';
  static const String manager = 'manager';
  static const String bartender = 'bartender';

  static const String defaultRole = bartender;

  static const Set<String> values = {owner, manager, bartender};

  static bool isValid(String role) => values.contains(role);
}
