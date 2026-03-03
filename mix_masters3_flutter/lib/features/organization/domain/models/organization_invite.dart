import 'invite_status.dart';

class OrganizationInvite {
  OrganizationInvite({
    required this.id,
    required this.organizationId,
    required this.invitedEmail,
    required this.status,
    this.createdAt,
    this.updatedAt,
  }) {
    if (!InviteStatus.isValid(status)) {
      throw ArgumentError('Invalid invite status: $status');
    }
  }

  final String id;
  final String organizationId;
  final String invitedEmail;
  final String status;
  final DateTime? createdAt;
  final DateTime? updatedAt;

  OrganizationInvite copyWith({
    String? id,
    String? organizationId,
    String? invitedEmail,
    String? status,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return OrganizationInvite(
      id: id ?? this.id,
      organizationId: organizationId ?? this.organizationId,
      invitedEmail: invitedEmail ?? this.invitedEmail,
      status: status ?? this.status,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}
