import 'package:flutter/material.dart';

class LibraryScreen extends StatelessWidget {
  const LibraryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Library')),
      body: const Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(Icons.local_bar, size: 72, color: Colors.black26),
            SizedBox(height: 16),
            Text(
              'Your specs will live here',
              style: TextStyle(color: Colors.black45),
            ),
          ],
        ),
      ),
    );
  }
}