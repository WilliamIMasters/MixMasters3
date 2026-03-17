import 'package:flutter/material.dart';
import 'package:pocketbase/pocketbase.dart';

import '../../../core/config/pocketbase_config.dart';
import '../../auth/data/auth_repository.dart';
import '../../cocktails/data/cocktail_pocketbase_repository.dart';
import '../data/invite_repository.dart';
import '../data/membership_repository.dart';
import '../domain/models/invite_status.dart';
import '../domain/models/membership_role.dart';
import '../domain/models/organization.dart';
import '../domain/models/organization_invite.dart';
import '../domain/models/organization_membership.dart';

class OrganizationDetailPage extends StatefulWidget {
  const OrganizationDetailPage({
    super.key,
    required this.authRepository,
    required this.organization,
    required this.currentMembership,
  });

  final AuthRepository authRepository;
  final Organization organization;
  final OrganizationMembership currentMembership;

  @override
  State<OrganizationDetailPage> createState() => _OrganizationDetailPageState();
}

class _OrganizationDetailPageState extends State<OrganizationDetailPage> {
  late final MembershipRepository _membershipRepository;
  late final InviteRepository _inviteRepository;
  late final CocktailPocketBaseRepository _cocktailRepository;
  final _inviteEmailController = TextEditingController();
  final _inviteFormKey = GlobalKey<FormState>();

  bool _isLoading = false;
  bool _isInviting = false;
  String? _removingMembershipId;
  String? _errorMessage;

  List<OrganizationMembership> _memberships = const [];
  List<OrganizationInvite> _pendingInvites = const [];
  List<RecordModel> _menus = const [];
  Map<String, _UserProfile> _userProfiles = const {};
  int _cocktailCount = 0;

  bool get _canManageMembers {
    final roles = widget.currentMembership.roles;
    return roles.contains(MembershipRole.owner) ||
        roles.contains(MembershipRole.manager);
  }

  @override
  void initState() {
    super.initState();
    _membershipRepository = MembershipRepository(
      pocketBase: widget.authRepository.client,
    );
    _inviteRepository = InviteRepository(
      pocketBase: widget.authRepository.client,
    );
    _cocktailRepository = CocktailPocketBaseRepository(
      pocketBase: widget.authRepository.client,
    );
    _reload();
  }

  @override
  void dispose() {
    _inviteEmailController.dispose();
    super.dispose();
  }

  Future<void> _reload() async {
    setState(() {
      _isLoading = true;
      _errorMessage = null;
    });

    try {
      final memberships = await _membershipRepository.listByOrganization(
        widget.organization.id,
      );
      final pendingInvites = await _inviteRepository.listByOrganization(
        widget.organization.id,
        statuses: const [InviteStatus.pending],
      );

      final memberIds = memberships
          .map((membership) => membership.memberUserId.trim())
          .where((id) => id.isNotEmpty)
          .toSet()
          .toList(growable: false);

      final cocktailGroups = await Future.wait(
        memberIds.map((memberId) => _cocktailRepository.listCocktails(ownerId: memberId)),
      );
      final uniqueCocktailIds = <String>{};
      for (final group in cocktailGroups) {
        for (final cocktail in group) {
          final id = cocktail.id;
          if (id != null && id.trim().isNotEmpty) {
            uniqueCocktailIds.add(id);
          }
        }
      }

      final users = await _loadUserProfiles(memberIds);
      final menus = await _loadMenus();

      if (!mounted) return;
      setState(() {
        _memberships = memberships;
        _pendingInvites = pendingInvites;
        _cocktailCount = uniqueCocktailIds.length;
        _userProfiles = users;
        _menus = menus;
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

  Future<Map<String, _UserProfile>> _loadUserProfiles(List<String> userIds) async {
    final users = <String, _UserProfile>{};
    for (final userId in userIds) {
      try {
        final record = await widget.authRepository.client
            .collection(PocketBaseConfig.usersCollection)
            .getOne(userId);
        users[userId] = _UserProfile(
          id: userId,
          name: record.getStringValue('name').trim(),
          email: record.getStringValue('email').trim(),
        );
      } catch (_) {
        users[userId] = _UserProfile(id: userId, name: '', email: '');
      }
    }
    return users;
  }

  Future<List<RecordModel>> _loadMenus() async {
    try {
      return await widget.authRepository.client
          .collection(PocketBaseConfig.menusCollection)
          .getFullList(
            filter:
                '${PocketBaseConfig.menuOrganizationField} = "${_escape(widget.organization.id)}"',
            sort: '-updated',
          );
    } on ClientException catch (error) {
      if (error.statusCode == 404) return const [];
      return const [];
    } catch (_) {
      return const [];
    }
  }

  Future<void> _submitInvite() async {
    if (!_canManageMembers || _isInviting) return;
    final form = _inviteFormKey.currentState;
    if (form == null || !form.validate()) return;

    final invitedEmail = _inviteEmailController.text.trim().toLowerCase();

    setState(() {
      _isInviting = true;
    });

    try {
      final existing = await _inviteRepository.findPendingInvite(
        organizationId: widget.organization.id,
        invitedEmail: invitedEmail,
      );
      if (existing != null) {
        throw StateError('A pending invite already exists for this email.');
      }

      await _inviteRepository.create(
        organizationId: widget.organization.id,
        invitedEmail: invitedEmail,
      );

      if (!mounted) return;
      _inviteEmailController.clear();
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Invite created.')),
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
          _isInviting = false;
        });
      }
    }
  }

  Future<void> _removeMembership(OrganizationMembership membership) async {
    if (!_canManageMembers || _removingMembershipId != null) return;
    if (!_canRemoveMembership(membership)) return;

    setState(() {
      _removingMembershipId = membership.id;
    });

    try {
      await _membershipRepository.delete(membership.id);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Member removed.')),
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
          _removingMembershipId = null;
        });
      }
    }
  }

  bool _canRemoveMembership(OrganizationMembership membership) {
    final isOwner = membership.roles.contains(MembershipRole.owner);
    final isSelf = membership.memberUserId == widget.authRepository.currentUserId;
    return !isOwner && !isSelf;
  }

  @override
  Widget build(BuildContext context) {
    final roleLabel = _roleLabel(widget.currentMembership.roles);
    final description = widget.organization.description?.trim();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Organization'),
        actions: [
          IconButton(
            onPressed: _reload,
            icon: const Icon(Icons.refresh),
            tooltip: 'Refresh',
          ),
        ],
      ),
      body: SafeArea(
        child: RefreshIndicator(
          onRefresh: _reload,
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (_isLoading) const LinearProgressIndicator(),
              if (_isLoading) const SizedBox(height: 12),
              if (_errorMessage != null)
                _InfoMessage(
                  title: 'Failed to load organization data',
                  subtitle: _errorMessage!,
                  icon: Icons.error_outline,
                ),
              Card(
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
                              widget.organization.name,
                              style: Theme.of(context).textTheme.titleLarge,
                            ),
                          ),
                          Chip(label: Text(roleLabel)),
                        ],
                      ),
                      if (description != null && description.isNotEmpty) ...[
                        const SizedBox(height: 4),
                        Text(description),
                      ],
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: _StatCard(
                              label: 'Members',
                              value: _memberships.length.toString(),
                              icon: Icons.groups_outlined,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: _StatCard(
                              label: 'Cocktails',
                              value: _cocktailCount.toString(),
                              icon: Icons.local_bar_outlined,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: _StatCard(
                              label: 'Menus',
                              value: _menus.length.toString(),
                              icon: Icons.menu_book_outlined,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              if (_canManageMembers) ...[
                _buildMemberManagementSection(),
                const SizedBox(height: 12),
              ],
              _buildMenusSection(),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildMemberManagementSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Member management', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 10),
            Form(
              key: _inviteFormKey,
              child: Row(
                children: [
                  Expanded(
                    child: TextFormField(
                      controller: _inviteEmailController,
                      keyboardType: TextInputType.emailAddress,
                      decoration: const InputDecoration(
                        labelText: 'Invite by email',
                        hintText: 'name@example.com',
                      ),
                      validator: (value) {
                        final text = value?.trim() ?? '';
                        if (text.isEmpty) return 'Enter an email';
                        if (!text.contains('@') || !text.contains('.')) {
                          return 'Enter a valid email';
                        }
                        return null;
                      },
                      onFieldSubmitted: (_) => _submitInvite(),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: _isInviting ? null : _submitInvite,
                    child: Text(_isInviting ? 'Inviting...' : 'Invite'),
                  ),
                ],
              ),
            ),
            if (_pendingInvites.isNotEmpty) ...[
              const SizedBox(height: 12),
              Text(
                'Pending invites (${_pendingInvites.length})',
                style: Theme.of(context).textTheme.labelLarge,
              ),
              const SizedBox(height: 6),
              ..._pendingInvites.map(
                (invite) => ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.mark_email_unread_outlined),
                  title: Text(invite.invitedEmail),
                  subtitle: Text('Status: ${_capitalize(invite.status)}'),
                ),
              ),
            ],
            const SizedBox(height: 8),
            Text(
              'Members (${_memberships.length})',
              style: Theme.of(context).textTheme.labelLarge,
            ),
            const SizedBox(height: 6),
            ..._memberships.map((membership) {
              final profile = _userProfiles[membership.memberUserId];
              final name = profile?.name.trim() ?? '';
              final email = profile?.email.trim() ?? '';
              final title = name.isNotEmpty
                  ? name
                  : email.isNotEmpty
                  ? email
                  : membership.memberUserId;

              final subtitleParts = <String>[
                _roleLabel(membership.roles),
                if (email.isNotEmpty && email != title) email,
              ];
              final removable = _canRemoveMembership(membership);
              final isRemoving = _removingMembershipId == membership.id;

              return ListTile(
                dense: true,
                contentPadding: EdgeInsets.zero,
                leading: const Icon(Icons.person_outline),
                title: Text(title),
                subtitle: Text(subtitleParts.join(' • ')),
                trailing: removable
                    ? IconButton(
                        onPressed: isRemoving ? null : () => _removeMembership(membership),
                        icon: isRemoving
                            ? const SizedBox(
                                width: 18,
                                height: 18,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Icon(Icons.person_remove_outlined),
                        tooltip: 'Remove member',
                      )
                    : null,
              );
            }),
          ],
        ),
      ),
    );
  }

  Widget _buildMenusSection() {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(14),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Organization menus', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            if (_menus.isEmpty)
              const Text('No menus have been created for this organization yet.')
            else
              ..._menus.map((menu) {
                final name = menu.getStringValue('name').trim();
                final subtitle = menu.getStringValue('description').trim();
                return ListTile(
                  dense: true,
                  contentPadding: EdgeInsets.zero,
                  leading: const Icon(Icons.menu_book_outlined),
                  title: Text(name.isEmpty ? 'Untitled menu' : name),
                  subtitle: subtitle.isEmpty ? null : Text(subtitle),
                );
              }),
          ],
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

  String _escape(String value) {
    return value.replaceAll(r'\', r'\\').replaceAll('"', r'\"');
  }
}

class _InfoMessage extends StatelessWidget {
  const _InfoMessage({
    required this.title,
    required this.subtitle,
    required this.icon,
  });

  final String title;
  final String subtitle;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            Icon(icon),
            const SizedBox(width: 10),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(title, style: Theme.of(context).textTheme.titleSmall),
                  const SizedBox(height: 2),
                  Text(subtitle),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _StatCard extends StatelessWidget {
  const _StatCard({
    required this.label,
    required this.value,
    required this.icon,
  });

  final String label;
  final String value;
  final IconData icon;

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

class _UserProfile {
  const _UserProfile({required this.id, required this.name, required this.email});

  final String id;
  final String name;
  final String email;
}
