import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../domain/models/organization.dart';

class OrganizationRepository {
  OrganizationRepository({
    required PocketBase pocketBase,
    this.collectionName = PocketBaseConfig.organizationsCollection,
    this.ownerFieldName = PocketBaseConfig.organizationOwnerField,
    this.descriptionFieldName = PocketBaseConfig.organizationDescriptionField,
  }) : _pocketBase = pocketBase;

  final PocketBase _pocketBase;
  final String collectionName;
  final String ownerFieldName;
  final String descriptionFieldName;

  Future<List<Organization>> listOrganizationsForOwner(
    String ownerUserId,
  ) async {
    if (ownerUserId.trim().isEmpty) return const [];
    final records = await _pocketBase
        .collection(collectionName)
        .getFullList(
          filter: '$ownerFieldName = "${_escape(ownerUserId)}"',
          sort: '-updated',
        );
    return records.map(_toOrganization).toList(growable: false);
  }

  Future<Organization?> findById(String id) async {
    if (id.trim().isEmpty) return null;
    try {
      final record = await _pocketBase.collection(collectionName).getOne(id);
      return _toOrganization(record);
    } on ClientException catch (error) {
      if (error.statusCode == 404) return null;
      rethrow;
    }
  }

  Future<Organization> create({
    required String name,
    required String ownerUserId,
    String? description,
  }) async {
    final normalizedDescription = description?.trim();
    final body = <String, dynamic>{
      'name': name.trim(),
      ownerFieldName: ownerUserId.trim(),
      if (normalizedDescription != null && normalizedDescription.isNotEmpty)
        descriptionFieldName: normalizedDescription,
    };

    try {
      final record = await _pocketBase.collection(collectionName).create(body: body);
      return _toOrganization(record);
    } on ClientException catch (error) {
      final responseText = error.response.toString().toLowerCase();
      final mentionsDescriptionField = responseText.contains(
        descriptionFieldName.toLowerCase(),
      );
      if (mentionsDescriptionField) {
        final fallbackBody = <String, dynamic>{
          'name': name.trim(),
          ownerFieldName: ownerUserId.trim(),
        };
        final record = await _pocketBase
            .collection(collectionName)
            .create(body: fallbackBody);
        return _toOrganization(record);
      }
      rethrow;
    }
  }

  Organization _toOrganization(RecordModel record) {
    final created = record.get<String>('created');
    final updated = record.get<String>('updated');
    return Organization(
      id: record.id,
      name: record.getStringValue('name'),
      ownerId: record.data[ownerFieldName]?.toString() ?? '',
      description: _normalizeNullable(record.data[descriptionFieldName]),
      createdAt: DateTime.tryParse(created),
      updatedAt: DateTime.tryParse(updated),
    );
  }

  String? _normalizeNullable(dynamic value) {
    final text = value?.toString();
    if (text == null || text.trim().isEmpty) return null;
    return text.trim();
  }

  String _escape(String value) {
    return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
  }
}
