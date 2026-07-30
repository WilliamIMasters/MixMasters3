"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { BrandMark } from "@/components/brand-mark";
import { OfflineBanner } from "@/components/offline-banner";
import { OrgSwitcher } from "@/components/org-switcher";
import { BottomNav } from "@/components/shell/bottom-nav";
import { Fab } from "@/components/shell/fab";
import { JiggerLine } from "@/components/ui/jigger-line";
import { useAuthStore } from "@/lib/auth-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Page-level utility (brand, offline status, org context) -- primary
          navigation lives in BottomNav below, not here. */}
      <header className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
          <BrandMark />
          <div className="flex flex-wrap items-center gap-4">
            <OfflineBanner />
            <OrgSwitcher />
          </div>
        </div>
        <JiggerLine />
      </header>
      {/* pb-40 (160px) clears the Fab's true extent (bottom-20 + size-14 =
          136px from the viewport bottom), not just BottomNav's h-16 (64px)
          -- the Fab sits higher than the nav, so sizing this off the nav
          alone left its last ~40px able to cover real scrolled content
          (e.g. the search page's Next button once Filters is expanded). */}
      <main className="flex-1 p-6 pb-40">{children}</main>
      <BottomNav />
      <Fab />
    </div>
  );
}
