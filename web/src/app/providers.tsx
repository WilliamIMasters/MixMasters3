"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuthStore } from "@/lib/auth-store";
import { queryClient } from "@/lib/query-client";

function subscribeToHydration(onStoreChange: () => void) {
  return useAuthStore.persist.onFinishHydration(onStoreChange);
}

function getHydrationSnapshot() {
  return useAuthStore.persist.hasHydrated();
}

// Forces the server (and React's first client hydration pass) to agree on
// "not hydrated yet", regardless of how fast localStorage rehydration
// actually resolves on the client — otherwise the two disagree and React
// throws a hydration-mismatch error (#418).
function getServerHydrationSnapshot() {
  return false;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const hasHydrated = useSyncExternalStore(
    subscribeToHydration,
    getHydrationSnapshot,
    getServerHydrationSnapshot,
  );

  if (!hasHydrated) {
    return null;
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>{children}</TooltipProvider>
    </QueryClientProvider>
  );
}
