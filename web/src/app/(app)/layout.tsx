"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { BrandMark } from "@/components/brand-mark";
import { OfflineBanner } from "@/components/offline-banner";
import { BottomNav } from "@/components/shell/bottom-nav";
import { Fab } from "@/components/shell/fab";
import { Button } from "@/components/ui/button";
import { JiggerLine } from "@/components/ui/jigger-line";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useDefaultOrgContext } from "@/hooks/use-default-org-context";
import { usePageTitle, useShowBackButton } from "@/hooks/use-page-title";
import { usePublishElementHeight } from "@/hooks/use-publish-element-height";
import { useAuthStore } from "@/lib/auth-store";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));
  const pageTitle = usePageTitle();
  const showBackButton = useShowBackButton();
  const headerRef = useRef<HTMLElement>(null);
  // Published so a page's own sticky sub-header (e.g. the Browse page's
  // search bar) can dock directly below this one without a hardcoded guess
  // -- this header's real height varies (offline banner).
  usePublishElementHeight(headerRef, "--app-header-height");
  // No visible UI (OrgSwitcher's dropdown is gone for good), but still needs
  // to run on every authenticated page the way OrgSwitcher used to, so a
  // sensible default org context exists before the user ever visits an org
  // detail page -- see the hook's own doc comment.
  useDefaultOrgContext();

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
      {/* Page-level utility (brand, offline status) -- primary navigation
          lives in BottomNav below, not here. Org context is now set by
          visiting an org's detail page (`/orgs/[orgId]`), not a header
          control -- see orgs-ui-design.md §1. Sticky so it (and a page's
          own sticky sub-header, if any) stay visible on scroll. */}
      <header ref={headerRef} className="sticky top-0 z-(--z-sticky) flex flex-col bg-background">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-3">
          <div className="flex items-center gap-2">
            {showBackButton && (
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Back"
                      onClick={() => router.back()}
                    />
                  }
                >
                  <ArrowLeft aria-hidden="true" />
                </TooltipTrigger>
                <TooltipContent side="right">Back</TooltipContent>
              </Tooltip>
            )}
            <BrandMark label={pageTitle} />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <OfflineBanner />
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
