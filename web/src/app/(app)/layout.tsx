"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { BrandMark } from "@/components/brand-mark";
import { OfflineBanner } from "@/components/offline-banner";
import { OrgSwitcher } from "@/components/org-switcher";
import { Button } from "@/components/ui/button";
import { JiggerLine } from "@/components/ui/jigger-line";
import { useAuth } from "@/hooks/use-auth";
import { useAuthStore } from "@/lib/auth-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-col">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
          <div className="flex flex-wrap items-center gap-6">
            <BrandMark />
            <Link href="/cocktails" className="text-sm font-medium text-muted-foreground hover:text-foreground">
              Browse
            </Link>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <OfflineBanner />
            <OrgSwitcher />
            <span className="text-sm text-muted-foreground">{user?.username}</span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut data-icon="inline-start" aria-hidden="true" />
              Log out
            </Button>
          </div>
        </div>
        <JiggerLine />
      </header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
