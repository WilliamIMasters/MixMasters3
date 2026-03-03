import 'membership_role.dart';

class OrganizationMembership {
  OrganizationMembership({
    required this.id,
    required this.organizationId,
    required this.memberUserId,
    List<String>? roles,
    required this.joinedAt,
    this.createdAt,
    this.updatedAt,
  }) : roles = List.unmodifiable(_sanitizeRoles(roles));

  final String id;
  final String organizationId;
  final String memberUserId;
  final List<String> roles;
  final DateTime joinedAt;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  static List<String> _sanitizeRoles(List<String>? rawRoles) {
    final normalized = rawRoles == null || rawRoles.isEmpty
        ? <String>[MembershipRole.defaultRole]
        : rawRoles;
    final unique = <String>{};
    for (final role in normalized) {
      final value = role.trim().toLowerCase();
      if (!MembershipRole.isValid(value)) {
        throw ArgumentError('Invalid membership role: $role');
      }
      unique.add(value);
    }
    return unique.toList(growable: false);
  }
}
