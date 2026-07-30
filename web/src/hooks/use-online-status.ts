"use client";

import { useSyncExternalStore } from "react";

function subscribe(onStoreChange: () => void) {
  window.addEventListener("online", onStoreChange);
  window.addEventListener("offline", onStoreChange);
  return () => {
    window.removeEventListener("online", onStoreChange);
    window.removeEventListener("offline", onStoreChange);
  };
}

function getSnapshot() {
  return navigator.onLine;
}

// Forces the server (and React's first client hydration pass) to agree on
// "online", regardless of the client's actual navigator.onLine value --
// same hydration-mismatch avoidance as Providers' own hydration gate
// (app/providers.tsx).
function getServerSnapshot() {
  return true;
}

/** Live online/offline signal backed by `navigator.onLine`, kept up to date
 * via the window's `online`/`offline` events. Uses `useSyncExternalStore`
 * (not `useState`+`useEffect`) so the initial read is never a synchronous
 * setState-in-effect. */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
