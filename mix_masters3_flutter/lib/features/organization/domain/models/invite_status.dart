abstract final class InviteStatus {
  static const String pending = 'pending';
  static const String accepted = 'accepted';
  static const String rejected = 'rejected';
  static const String revoked = 'revoked';

  static const Set<String> values = {pending, accepted, rejected, revoked};

  static bool isValid(String status) => values.contains(status);
}
