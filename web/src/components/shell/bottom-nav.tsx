"use client";

import { Home, Library, User, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof Home;
  isActive: (pathname: string) => boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home", icon: Home, isActive: (pathname) => pathname === "/" },
  { href: "/cocktails", label: "Library", icon: Library, isActive: (pathname) => pathname.startsWith("/cocktails") },
  { href: "/orgs", label: "My Orgs", icon: Users, isActive: (pathname) => pathname.startsWith("/orgs") },
  { href: "/profile", label: "My Profile", icon: User, isActive: (pathname) => pathname.startsWith("/profile") },
];

/** Persistent primary navigation -- the app's only nav surface (the header
 * carries page-level utility, not navigation; see (app)/layout.tsx). Shown
 * at every viewport size, not mobile-only. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-(--z-sticky) flex h-16 items-stretch border-t border-border bg-card"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
        const active = isActive(pathname);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium outline-none transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
              active ? "text-primary" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
