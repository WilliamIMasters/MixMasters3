import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../domain/models/membership_role.dart';
import '../domain/models/organization_membership.dart';

class MembershipRepository {
  MembershipRepository({
    required PocketBase pocketBase,
    this.collectionName = PocketBaseConfig.membershipsCollection,
    this.organizationFieldName = PocketBaseConfig.membershipOrganizationField,
    this.memberFieldName = PocketBaseConfig.membershipUserField,
    this.rolesFieldName = PocketBaseConfig.membershipRolesField,
    this.joinedAtFieldName = PocketBaseConfig.membershipJoinedAtField,
  }) : _pocketBase = pocketBase;

  final PocketBase _pocketBase;
  final String collectionName;
  final String organizationFieldName;
  final String memberFieldName;
  final String rolesFieldName;
  final String joinedAtFieldName;

  Future<List<OrganizationMembership>> listByOrganization(
    String organizationId,
  ) async {
    if (organizationId.trim().isEmpty) return const [];
    final records = await _pocketBase
        .collection(collectionName)
        .getFullList(
          filter: '$organizationFieldName = "${_escape(organizationId)}"',
          sort: '-$joinedAtFieldName,-updated',
        );
    return records.map(_toMembership).toList(growable: false);
  }

  Future<List<OrganizationMembership>> listByMember(String memberUserId) async {
    if (memberUserId.trim().isEmpty) return const [];
    final records = await _pocketBase
        .collection(collectionName)
        .getFullList(
          filter: '$memberFieldName = "${_escape(memberUserId)}"',
          sort: '-$joinedAtFieldName,-updated',
        );
    return records.map(_toMembership).toList(growable: false);
  }

  Future<OrganizationMembership> create({
    required String organizationId,
    required String memberUserId,
    List<String>? roles,
    DateTime? joinedAt,
  }) async {
    final joined = (joinedAt ?? DateTime.now().toUtc()).toIso8601String();
    final normalizedRoles = _normalizeRoles(roles);

    final record = await _pocketBase
        .collection(collectionName)
        .create(
          body: {
            organizationFieldName: organizationId.trim(),
            memberFieldName: memberUserId.trim(),
            rolesFieldName: normalizedRoles,
            joinedAtFieldName: joined,
          },
        );
    return _toMembership(record);
  }

  Future<void> delete(String membershipId) async {
    final normalized = membershipId.trim();
    if (normalized.isEmpty) {
      throw ArgumentError('Membership id is required for delete.');
    }
    await _pocketBase.collection(collectionName).delete(normalized);
  }

  OrganizationMembership _toMembership(RecordModel record) {
    final created = record.get<String>('created');
    final updated = record.get<String>('updated');
    return OrganizationMembership(
      id: record.id,
      organizationId: record.data[organizationFieldName]?.toString() ?? '',
      memberUserId: record.data[memberFieldName]?.toString() ?? '',
      roles: _parseRoles(record.data[rolesFieldName]),
      joinedAt: _parseDate(record.data[joinedAtFieldName] ?? created),
      createdAt: DateTime.tryParse(created),
      updatedAt: DateTime.tryParse(updated),
    );
  }

  List<String> _normalizeRoles(List<String>? roles) {
    final raw = roles == null || roles.isEmpty
        ? <String>[MembershipRole.defaultRole]
        : roles;
    final normalized = <String>{};
    for (final role in raw) {
      final value = role.trim().toLowerCase();
      if (!MembershipRole.isValid(value)) {
        throw ArgumentError('Invalid membership role: $role');
      }
      normalized.add(value);
    }
    return normalized.toList(growable: false);
  }

  List<String> _parseRoles(dynamic raw) {
    if (raw is List) {
      return raw.map((role) => role.toString().toLowerCase()).toList();
    }
    if (raw is String && raw.trim().isNotEmpty) {
      return <String>[raw.toLowerCase()];
    }
    return <String>[MembershipRole.defaultRole];
  }

  DateTime _parseDate(dynamic value) {
    final parsed = DateTime.tryParse(value?.toString() ?? '');
    return parsed?.toUtc() ?? DateTime.now().toUtc();
  }

  String _escape(String value) {
    return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
  }
}
