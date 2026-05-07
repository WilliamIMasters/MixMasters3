import 'package:pocketbase/pocketbase.dart';

class PocketBaseService {
  static final PocketBaseService _instance = PocketBaseService._internal();
  factory PocketBaseService() => _instance;
  PocketBaseService._internal();

  // Change this to your machine's IP if testing on a physical device
  // e.g. 'http://192.168.1.x:8090'
  static const String _baseUrl = 'http://127.0.0.1:8090';

  late final PocketBase _pb;

  PocketBase get pb => _pb;

  Future<void> init() async {
    _pb = PocketBase(_baseUrl);
  }
}