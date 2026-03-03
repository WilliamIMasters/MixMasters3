import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../domain/models/invite_status.dart';
import '../domain/models/organization_invite.dart';

class InviteRepository {
  InviteRepository({
    required PocketBase pocketBase,
    this.collectionName = PocketBaseConfig.invitesCollection,
    this.organizationFieldName = PocketBaseConfig.inviteOrganizationField,
    this.invitedEmailFieldName = PocketBaseConfig.inviteEmailField,
    this.statusFieldName = PocketBaseConfig.inviteStatusField,
  }) : _pocketBase = pocketBase;

  final PocketBase _pocketBase;
  final String collectionName;
  final String organizationFieldName;
  final String invitedEmailFieldName;
  final String statusFieldName;

  Future<List<OrganizationInvite>> listByOrganization(
    String organizationId, {
    List<String>? statuses,
  }) async {
    if (organizationId.trim().isEmpty) return const [];
    final filter = _buildOrgFilter(organizationId, statuses: statuses);
    final records = await _pocketBase
        .collection(collectionName)
        .getFullList(filter: filter, sort: '-created');
    return records.map(_toInvite).toList(growable: false);
  }

  Future<OrganizationInvite?> findPendingInvite({
    required String organizationId,
    required String invitedEmail,
  }) async {
    final page = await _pocketBase
        .collection(collectionName)
        .getList(
          page: 1,
          perPage: 1,
          filter:
              '$organizationFieldName = "${_escape(organizationId)}" && '
              '$invitedEmailFieldName = "${_escape(invitedEmail.toLowerCase())}" && '
              '$statusFieldName = "${InviteStatus.pending}"',
        );
    if (page.items.isEmpty) return null;
    return _toInvite(page.items.first);
  }

  Future<OrganizationInvite> create({
    required String organizationId,
    required String invitedEmail,
    String status = InviteStatus.pending,
  }) async {
    final normalizedStatus = status.trim().toLowerCase();
    if (!InviteStatus.isValid(normalizedStatus)) {
      throw ArgumentError('Invalid invite status: $status');
    }

    final record = await _pocketBase
        .collection(collectionName)
        .create(
          body: {
            organizationFieldName: organizationId.trim(),
            invitedEmailFieldName: invitedEmail.trim().toLowerCase(),
            statusFieldName: normalizedStatus,
          },
        );
    return _toInvite(record);
  }

  Future<OrganizationInvite> updateStatus({
    required String inviteId,
    required String status,
  }) async {
    final normalizedStatus = status.trim().toLowerCase();
    if (!InviteStatus.isValid(normalizedStatus)) {
      throw ArgumentError('Invalid invite status: $status');
    }

    final record = await _pocketBase
        .collection(collectionName)
        .update(inviteId, body: {statusFieldName: normalizedStatus});
    return _toInvite(record);
  }

  OrganizationInvite _toInvite(RecordModel record) {
    final created = record.get<String>('created');
    final updated = record.get<String>('updated');
    return OrganizationInvite(
      id: record.id,
      organizationId: record.data[organizationFieldName]?.toString() ?? '',
      invitedEmail: record.data[invitedEmailFieldName]?.toString() ?? '',
      status: (record.data[statusFieldName]?.toString() ?? InviteStatus.pending)
          .toLowerCase(),
      createdAt: DateTime.tryParse(created),
      updatedAt: DateTime.tryParse(updated),
    );
  }

  String _buildOrgFilter(String organizationId, {List<String>? statuses}) {
    final base = '$organizationFieldName = "${_escape(organizationId)}"';
    if (statuses == null || statuses.isEmpty) return base;

    final validStatuses = statuses
        .map((status) => status.trim().toLowerCase())
        .where(InviteStatus.isValid)
        .toList(growable: false);
    if (validStatuses.isEmpty) return base;

    final statusFilters = validStatuses
        .map((status) => '$statusFieldName = "${_escape(status)}"')
        .join(' || ');
    return '$base && ($statusFilters)';
  }

  String _escape(String value) {
    return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
  }
}
