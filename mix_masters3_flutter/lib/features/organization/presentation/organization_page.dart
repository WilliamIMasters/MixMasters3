import 'package:flutter/material.dart';
import 'package:pocketbase/pocketbase.dart';

import '../../auth/data/auth_repository.dart';
import '../data/invite_repository.dart';
import '../data/membership_repository.dart';
import '../data/organization_repository.dart';
import '../domain/models/invite_status.dart';
import '../domain/models/membership_role.dart';
import '../domain/models/organization.dart';
import '../domain/models/organization_membership.dart';

class OrganizationPage extends StatefulWidget {
  const OrganizationPage({super.key, required this.authRepository});

  final AuthRepository authRepository;

  @override
  State<OrganizationPage> createState() => _OrganizationPageState();
}

class _OrganizationPageState extends State<OrganizationPage> {
  late final OrganizationRepository _organizationRepository;
  late final MembershipRepository _membershipRepository;
  late final InviteRepository _inviteRepository;

  bool _isLoading = false;
  bool _isCreatingOrganization = false;
  String? _errorMessage;
  List<_OrganizationSummary> _summaries = const [];

  @override
  void initState() {
    super.initState();
    _organizationRepository = OrganizationRepository(
      pocketBase: widget.authRepository.client,
    );
    _membershipRepository = MembershipRepository(
      pocketBase: widget.authRepository.client,
    );
    _inviteRepository = InviteRepository(
      pocketBase: widget.authRepository.client,
    );
    _reload();
  }

  Future<void> _reload() async {
    final userId = widget.authRepository.currentUserId.trim();
    if (!mounted) return;
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final summaries = userId.isEmpty
          ? const <_OrganizationSummary>[]
          : await _loadSummariesForUser(userId);
      if (!mounted) return;
      setState(() {
        _summaries = summaries;
      });
    } catch (error) {
      if (!mounted) return;
      setState(() {
        _errorMessage = error.toString();
      });
    } finally {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
      }
    }
  }

  Future<List<_OrganizationSummary>> _loadSummariesForUser(
    String userId,
  ) async {
    final memberships = await _membershipRepository.listByMember(userId);
    if (memberships.isEmpty) return const [];

    final summaries = await Future.wait(
      memberships.map((membership) async {
        final organization = await _organizationRepository.findById(
          membership.organizationId,
        );
        if (organization == null) return null;

        final memberList = await _membershipRepository.listByOrganization(
          membership.organizationId,
        );
        final pendingInvites = await _inviteRepository.listByOrganization(
          membership.organizationId,
          statuses: const [InviteStatus.pending],
        );

        return _OrganizationSummary(
          organization: organization,
          membership: membership,
          memberCount: memberList.length,
          pendingInviteCount: pendingInvites.length,
        );
      }),
    );

    final valid = summaries.whereType<_OrganizationSummary>().toList(
      growable: false,
    );
    valid.sort(
      (a, b) => b.membership.joinedAt.compareTo(a.membership.joinedAt),
    );
    return valid;
  }

  Future<void> _createOrganization() async {
    if (_isCreatingOrganization) return;

    final name = await showDialog<String>(
      context: context,
      builder: (_) => const _CreateOrganizationDialog(),
    );
    if (!mounted || name == null || name.isEmpty) return;

    final userId = widget.authRepository.currentUserId.trim();
    if (userId.isEmpty) return;

    setState(() {
      _isCreatingOrganization = true;
    });

    try {
      final organization = await _organizationRepository.create(
        name: name,
        ownerUserId: userId,
      );

      await _membershipRepository.create(
        organizationId: organization.id,
        memberUserId: userId,
        roles: const [MembershipRole.owner],
        joinedAt: DateTime.now().toUtc(),
      );

      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Created organization "${organization.name}"')),
      );
      await _reload();
    } on ClientException catch (error) {
      if (!mounted) return;
      final message = error.response['message']?.toString() ?? error.toString();
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(message)));
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(
        context,
      ).showSnackBar(SnackBar(content: Text(error.toString())));
    } finally {
      if (mounted) {
        setState(() {
          _isCreatingOrganization = false;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: RefreshIndicator(
        onRefresh: _reload,
        child: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            if (_isLoading) const LinearProgressIndicator(),
            if (_isLoading) const SizedBox(height: 12),
            if (_errorMessage != null)
              _MessageCard(
                icon: Icons.error_outline,
                title: 'Failed to load organization data',
                subtitle: _errorMessage!,
                actionLabel: 'Try again',
                onAction: _reload,
              )
            else if (_summaries.isEmpty)
              _MessageCard(
                icon: Icons.business_outlined,
                title: 'No organization yet',
                subtitle: 'Create an organization to start inviting your team.',
                actionLabel: _isCreatingOrganization
                    ? 'Creating...'
                    : 'Create New Organization',
                onAction: _isCreatingOrganization ? null : _createOrganization,
              )
            else ...[
              Row(
                children: [
                  Text(
                    'Your Organizations',
                    style: Theme.of(context).textTheme.headlineSmall,
                  ),
                  const Spacer(),
                  FilledButton.icon(
                    onPressed: _isCreatingOrganization
                        ? null
                        : _createOrganization,
                    icon: const Icon(Icons.add),
                    label: const Text('New'),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ..._summaries.map((summary) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _OrganizationCard(summary: summary),
                );
              }),
            ],
          ],
        ),
      ),
    );
  }
}

class _CreateOrganizationDialog extends StatefulWidget {
  const _CreateOrganizationDialog();

  @override
  State<_CreateOrganizationDialog> createState() =>
      _CreateOrganizationDialogState();
}

class _CreateOrganizationDialogState extends State<_CreateOrganizationDialog> {
  final _nameController = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _nameController.dispose();
    super.dispose();
  }

  void _submit() {
    final form = _formKey.currentState;
    if (form == null || !form.validate()) return;
    Navigator.of(context).pop(_nameController.text.trim());
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Create Organization'),
      content: Form(
        key: _formKey,
        child: TextFormField(
          controller: _nameController,
          autofocus: true,
          decoration: const InputDecoration(labelText: 'Organization name'),
          validator: (value) {
            if (value == null || value.trim().isEmpty) {
              return 'Enter an organization name';
            }
            if (value.trim().length < 3) {
              return 'Use at least 3 characters';
            }
            return null;
          },
          onFieldSubmitted: (_) => _submit(),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: const Text('Cancel'),
        ),
        FilledButton(onPressed: _submit, child: const Text('Create')),
      ],
    );
  }
}

class _OrganizationSummary {
  const _OrganizationSummary({
    required this.organization,
    required this.membership,
    required this.memberCount,
    required this.pendingInviteCount,
  });

  final Organization organization;
  final OrganizationMembership membership;
  final int memberCount;
  final int pendingInviteCount;
}

class _OrganizationCard extends StatelessWidget {
  const _OrganizationCard({required this.summary});

  final _OrganizationSummary summary;

  @override
  Widget build(BuildContext context) {
    final joined = _formatDate(summary.membership.joinedAt);
    final roles = summary.membership.roles;

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Expanded(
                  child: Text(
                    summary.organization.name,
                    style: Theme.of(context).textTheme.titleLarge,
                  ),
                ),
                if (roles.contains(MembershipRole.owner))
                  Chip(
                    label: const Text('Owner'),
                    visualDensity: VisualDensity.compact,
                  ),
              ],
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: roles
                  .map(
                    (role) => Chip(
                      label: Text(_formatRole(role)),
                      visualDensity: VisualDensity.compact,
                    ),
                  )
                  .toList(growable: false),
            ),
            const SizedBox(height: 8),
            Text('Members: ${summary.memberCount}'),
            Text('Pending invites: ${summary.pendingInviteCount}'),
            Text('Joined: $joined'),
          ],
        ),
      ),
    );
  }

  String _formatRole(String role) {
    if (role.isEmpty) return role;
    return role[0].toUpperCase() + role.substring(1).toLowerCase();
  }

  String _formatDate(DateTime value) {
    final local = value.toLocal();
    final year = local.year.toString().padLeft(4, '0');
    final month = local.month.toString().padLeft(2, '0');
    final day = local.day.toString().padLeft(2, '0');
    return '$year-$month-$day';
  }
}

class _MessageCard extends StatelessWidget {
  const _MessageCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.actionLabel,
    required this.onAction,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final String actionLabel;
  final VoidCallback? onAction;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, size: 28, color: Theme.of(context).colorScheme.primary),
            const SizedBox(height: 10),
            Text(title, style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 6),
            Text(subtitle),
            const SizedBox(height: 12),
            FilledButton(onPressed: onAction, child: Text(actionLabel)),
          ],
        ),
      ),
    );
  }
}
