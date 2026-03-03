import 'package:flutter/material.dart';

import '../../account/presentation/account_page.dart';
import '../../auth/data/auth_repository.dart';
import '../../cocktails/domain/recently_viewed_store.dart';
import '../../cocktails/presentation/pages/cocktail_editor_page.dart';
import '../../home/presentation/home_page.dart';
import '../../library/presentation/library_page.dart';
import '../../organization/presentation/organization_page.dart';

class MainShell extends StatefulWidget {
  const MainShell({
    super.key,
    required this.authRepository,
    required this.recentlyViewedStore,
    required this.onSignedOut,
  });

  final AuthRepository authRepository;
  final RecentlyViewedStore recentlyViewedStore;
  final VoidCallback onSignedOut;

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _selectedIndex = 0;
  int _libraryReloadSignal = 0;

  Future<void> _openAddCocktail() async {
    final created = await Navigator.of(context).push<bool>(
      MaterialPageRoute(
        builder: (_) =>
            CocktailEditorPage(authRepository: widget.authRepository),
      ),
    );
    if (created == true) {
      setState(() {
        _selectedIndex = 1;
        _libraryReloadSignal += 1;
      });
    }
  }

  void _openLibraryTab() {
    setState(() {
      _selectedIndex = 1;
    });
  }

  @override
  Widget build(BuildContext context) {
    final pages = <Widget>[
      HomePage(
        authRepository: widget.authRepository,
        recentlyViewedStore: widget.recentlyViewedStore,
        onAddCocktail: _openAddCocktail,
        onOpenLibrary: _openLibraryTab,
      ),
      LibraryPage(
        authRepository: widget.authRepository,
        reloadSignal: _libraryReloadSignal,
        recentlyViewedStore: widget.recentlyViewedStore,
      ),
      OrganizationPage(authRepository: widget.authRepository),
      AccountPage(
        authRepository: widget.authRepository,
        onSignedOut: widget.onSignedOut,
      ),
    ];

    final titles = <String>['Home', 'Library', 'Organisation', 'Account'];

    return Scaffold(
      appBar: AppBar(title: Text(titles[_selectedIndex])),
      body: IndexedStack(index: _selectedIndex, children: pages),
      floatingActionButton: _selectedIndex == 1
          ? FloatingActionButton.extended(
              onPressed: _openAddCocktail,
              icon: const Icon(Icons.add),
              label: const Text('Add Cocktail'),
            )
          : null,
      bottomNavigationBar: NavigationBar(
        selectedIndex: _selectedIndex,
        onDestinationSelected: (index) {
          setState(() {
            _selectedIndex = index;
          });
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.menu_book_outlined),
            selectedIcon: Icon(Icons.menu_book),
            label: 'Library',
          ),
          NavigationDestination(
            icon: Icon(Icons.business_outlined),
            selectedIcon: Icon(Icons.business),
            label: 'Organisation',
          ),
          NavigationDestination(
            icon: Icon(Icons.account_circle_outlined),
            selectedIcon: Icon(Icons.account_circle),
            label: 'Account',
          ),
        ],
      ),
    );
  }
}
