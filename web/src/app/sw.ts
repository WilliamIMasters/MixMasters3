/// <reference lib="webworker" />
// Excluded from the project's root tsconfig (see web/tsconfig.json) --
// `self` here is the service worker global scope, not `dom`'s `window`,
// and mixing "webworker"/"dom" libs in the same `tsc` program isn't
// possible. Serwist's own webpack build compiles this file independently.

import { CacheFirst, NetworkFirst, Serwist, StaleWhileRevalidate } from "serwist";
import type { PrecacheEntry, RuntimeCaching, SerwistGlobalConfig } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

// Deliberately NOT `defaultCache` as-is -- only the app shell and static
// assets are cached here. Cocktail/ingredient/search data is cached
// explicitly via Dexie (web/src/offline/), never by the service worker,
// per docs/architecture.md ("data caching is handled explicitly via Dexie,
// not the SW cache"). The API also lives on a different origin/port than
// this app, so same-origin runtime-caching rules wouldn't reach it even by
// accident.
const runtimeCaching: RuntimeCaching[] = [
  {
    // Next's build output is content-hashed -- safe to cache forever.
    matcher: ({ sameOrigin, url }) => sameOrigin && url.pathname.startsWith("/_next/static/"),
    handler: new CacheFirst({ cacheName: "static-assets" }),
  },
  {
    matcher: ({ sameOrigin, url }) =>
      sameOrigin && (url.pathname.startsWith("/icons/") || url.pathname === "/manifest.webmanifest"),
    handler: new StaleWhileRevalidate({ cacheName: "app-shell-assets" }),
  },
  {
    // The document itself, for pages the user has already visited -- this
    // is what makes a hard reload while offline able to boot the app shell
    // at all (the two rules above only cover assets *within* an
    // already-loaded page). Still not API data: this only ever caches the
    // last-seen HTML for a given route, not any fetch response.
    matcher: ({ request }) => request.mode === "navigate",
    handler: new NetworkFirst({ cacheName: "pages", networkTimeoutSeconds: 3 }),
  },
];

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
});

serwist.addEventListeners();
