"use client";

import { usePathname } from "next/navigation";

// Checked first, and always wins over PREFIX_RULES below regardless of
// where a new entry gets added -- unlike an ordered array of `startsWith`
// tests, adding an exact route here can never be silently shadowed by a
// broader prefix rule.
const EXACT_TITLES: Record<string, string> = {
  "/": "Home",
  "/cocktails/new": "New cocktail",
  "/cocktails": "Library",
  "/orgs": "My orgs",
  "/profile": "My profile",
};

// Only consulted once no exact match is found above. Order matters here
// (more specific first) since these ARE plain `startsWith`/`endsWith`
// prefix tests, unlike the exact-match lookup above.
const PREFIX_RULES: { test: (path: string) => boolean; title: string }[] = [
  { test: (path) => path.startsWith("/cocktails/") && path.endsWith("/edit"), title: "Edit cocktail" },
  { test: (path) => path.startsWith("/cocktails/"), title: "Cocktail details" },
  { test: (path) => path.startsWith("/orgs/") && path.includes("/menus/"), title: "Menu details" },
  { test: (path) => path.startsWith("/orgs/"), title: "Org details" },
];

const DEFAULT_TITLE = "Cocktail Spec App";

/** The current page's name for the app shell header, replacing the static
 * wordmark once signed in -- e.g. "Home" on "/", "My profile" on "/profile". */
export function usePageTitle(): string {
  const pathname = usePathname();
  return (
    EXACT_TITLES[pathname] ?? PREFIX_RULES.find((rule) => rule.test(pathname))?.title ?? DEFAULT_TITLE
  );
}

/** Whether the shell header's Back button should render for the current
 * route. True on every screen reached by drilling into a record (a
 * cocktail's detail/edit view, the create form, an org's detail screen, or
 * one of its menus) -- false on the four primary BottomNav destinations
 * (Home, Library, My orgs, My profile), which have no "back" within the
 * app's own navigation to go to. The trailing slash on each prefix is what
 * excludes the bare list route itself (`/cocktails`, `/orgs`) while still
 * matching everything nested under it. */
export function useShowBackButton(): boolean {
  const pathname = usePathname();
  return pathname.startsWith("/cocktails/") || pathname.startsWith("/orgs/");
}
