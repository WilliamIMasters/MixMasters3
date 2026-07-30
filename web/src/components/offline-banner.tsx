"use client";

import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineBanner() {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <p role="status" className="text-sm font-medium text-muted-foreground">
      You&apos;re offline — showing cached data where available.
    </p>
  );
}
