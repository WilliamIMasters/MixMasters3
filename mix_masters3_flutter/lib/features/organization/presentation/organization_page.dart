import 'package:flutter/material.dart';
import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../../auth/data/auth_repository.dart';
import '../../cocktails/data/cocktail_pocketbase_repository.dart';
import '../data/membership_repository.dart';
import '../data/organization_repository.dart';
import '../domain/models/membership_role.dart';
import '../domain/models/organization.dart';
import '../domain/models/organization_membership.dart';
import 'organization_detail_page.dart';

class OrganizationPage extends StatefulWidget {
  const OrganizationPage({super.key, required this.authRepository});

  final AuthRepository authRepository;

  @override
  State<OrganizationPage> createState() => _OrganizationPageState();
}

class _OrganizationPageState extends State<OrganizationPage> {
  late final OrganizationRepository _organizationRepository;
  late final MembershipRepository _membershipRepository;
  late final CocktailPocketBaseRepository _cocktailRepository;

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
    _cocktailRepository = CocktailPocketBaseRepository(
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

  Future<List<_OrganizationSummary>> _loadSummariesForUser(String userId) async {
    final memberships = await _membershipRepository.listByMember(userId);
    if (memberships.isEmpty) return const [];

    final summaries = await Future.wait(
      memberships.map((membership) async {
        final organization = await _organizationRepository.findById(
          membership.organizationId,
        );
        if (organization == null) return null;

        final orgMemberships = await _membershipRepository.listByOrganization(
          membership.organizationId,
        );
        final memberIds = orgMemberships
            .map((item) => item.memberUserId.trim())
            .where((id) => id.isNotEmpty)
            .toSet()
            .toList(growable: false);

        final cocktailGroups = await Future.wait(
          memberIds.map(
            (memberId) => _cocktailRepository.listCocktails(ownerId: memberId),
          ),
        );
        final cocktailIds = <String>{};
        for (final group in cocktailGroups) {
          for (final cocktail in group) {
            final id = cocktail.id;
            if (id != null && id.trim().isNotEmpty) {
              cocktailIds.add(id);
            }
          }
        }

        final menuCount = await _loadMenuCount(organization.id);

        return _OrganizationSummary(
          organization: organization,
          membership: membership,
          memberCount: orgMemberships.length,
          cocktailCount: cocktailIds.length,
          menuCount: menuCount,
        );
      }),
    );

    final valid = summaries.whereType<_OrganizationSummary>().toList(
      growable: false,
    );
    valid.sort((a, b) => b.membership.joinedAt.compareTo(a.membership.joinedAt));
    return valid;
  }

  Future<int> _loadMenuCount(String organizationId) async {
    try {
      final records = await widget.authRepository.client
          .collection(PocketBaseConfig.menusCollection)
          .getFullList(
            filter:
                '${PocketBaseConfig.menuOrganizationField} = "${_escape(organizationId)}"',
          );
      return records.length;
    } catch (_) {
      return 0;
    }
  }

  Future<void> _createOrganization() async {
    if (_isCreatingOrganization) return;

    final input = await showDialog<_OrganizationInput>(
      context: context,
      builder: (_) => const _CreateOrganizationDialog(),
    );
    if (!mounted || input == null || input.name.isEmpty) return;

    final userId = widget.authRepository.currentUserId.trim();
    if (userId.isEmpty) return;

    setState(() {
      _isCreatingOrganization = true;
    });

    try {
      final organization = await _organizationRepository.create(
        name: input.name,
        description: input.description,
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
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
    } catch (error) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(error.toString())));
    } finally {
      if (mounted) {
        setState(() {
          _isCreatingOrganization = false;
        });
      }
    }
  }

  Future<void> _openOrganization(_OrganizationSummary summary) async {
    await Navigator.of(context).push<void>(
      MaterialPageRoute(
        builder: (_) => OrganizationDetailPage(
          authRepository: widget.authRepository,
          organization: summary.organization,
          currentMembership: summary.membership,
        ),
      ),
    );
    if (mounted) {
      await _reload();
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
                    onPressed: _isCreatingOrganization ? null : _createOrganization,
                    icon: const Icon(Icons.add),
                    label: const Text('New'),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ..._summaries.map((summary) {
                return Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: _OrganizationCard(
                    summary: summary,
                    onTap: () => _openOrganization(summary),
                  ),
                );
              }),
            ],
          ],
        ),
      ),
    );
  }

  String _escape(String value) {
    return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
  }
}

class _CreateOrganizationDialog extends StatefulWidget {
  const _CreateOrganizationDialog();

  @override
  State<_CreateOrganizationDialog> createState() => _CreateOrganizationDialogState();
}

class _CreateOrganizationDialogState extends State<_CreateOrganizationDialog> {
  final _nameController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  @override
  void dispose() {
    _nameController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  void _submit() {
    final form = _formKey.currentState;
    if (form == null || !form.validate()) return;
    Navigator.of(context).pop(
      _OrganizationInput(
        name: _nameController.text.trim(),
        description: _descriptionController.text.trim(),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: const Text('Create Organization'),
      content: Form(
        key: _formKey,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextFormField(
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
            const SizedBox(height: 10),
            TextFormField(
              controller: _descriptionController,
              minLines: 2,
              maxLines: 3,
              decoration: const InputDecoration(labelText: 'Description (optional)'),
            ),
          ],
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

class _OrganizationInput {
  const _OrganizationInput({required this.name, required this.description});

  final String name;
  final String description;
}

class _OrganizationSummary {
  const _OrganizationSummary({
    required this.organization,
    required this.membership,
    required this.memberCount,
    required this.cocktailCount,
    required this.menuCount,
  });

  final Organization organization;
  final OrganizationMembership membership;
  final int memberCount;
  final int cocktailCount;
  final int menuCount;
}

class _OrganizationCard extends StatelessWidget {
  const _OrganizationCard({required this.summary, required this.onTap});

  final _OrganizationSummary summary;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final roleLabel = _roleLabel(summary.membership.roles);
    final description = summary.organization.description?.trim();

    return Card(
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.all(14),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    child: Text(
                      summary.organization.name,
                      style: Theme.of(context).textTheme.titleLarge,
                    ),
                  ),
                  Chip(label: Text(roleLabel)),
                ],
              ),
              if (description != null && description.isNotEmpty) ...[
                const SizedBox(height: 4),
                Text(description, style: Theme.of(context).textTheme.bodyMedium),
              ],
              const SizedBox(height: 12),
              Row(
                children: [
                  Expanded(
                    child: _StatTile(
                      icon: Icons.groups_outlined,
                      label: 'Members',
                      value: summary.memberCount.toString(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _StatTile(
                      icon: Icons.local_bar_outlined,
                      label: 'Cocktails',
                      value: summary.cocktailCount.toString(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: _StatTile(
                      icon: Icons.menu_book_outlined,
                      label: 'Menus',
                      value: summary.menuCount.toString(),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  String _roleLabel(List<String> roles) {
    if (roles.contains(MembershipRole.owner)) return 'Owner';
    if (roles.contains(MembershipRole.manager)) return 'Manager';
    if (roles.contains(MembershipRole.bartender)) return 'Bartender';
    if (roles.isEmpty) return 'Member';
    return _capitalize(roles.first);
  }

  String _capitalize(String value) {
    if (value.isEmpty) return value;
    return value.substring(0, 1).toUpperCase() + value.substring(1).toLowerCase();
  }
}

class _StatTile extends StatelessWidget {
  const _StatTile({
    required this.icon,
    required this.label,
    required this.value,
  });

  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 9),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerHighest.withValues(alpha: 0.35),
        borderRadius: BorderRadius.circular(12),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18),
          const SizedBox(height: 4),
          Text(value, style: Theme.of(context).textTheme.titleMedium),
          Text(label, style: Theme.of(context).textTheme.labelSmall),
        ],
      ),
    );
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
