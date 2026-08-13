import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { vi } from "vitest";

import AppLayout from "./layout";

const { usePathnameMock, backMock } = vi.hoisted(() => ({
  usePathnameMock: vi.fn(),
  backMock: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: usePathnameMock,
  useRouter: () => ({ back: backMock, replace: vi.fn() }),
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { accessToken: string | null }) => unknown) => selector({ accessToken: "token" }),
}));

vi.mock("@/hooks/use-online-status", () => ({
  useOnlineStatus: () => true,
}));

// `useDefaultOrgContext` (mirrors the old OrgSwitcher's auto-select-first-org
// effect) pulls in `useMyOrgs`, which needs a live QueryClient this layout
// test never sets up -- mocked out since org data isn't what this file
// exercises.
vi.mock("@/hooks/use-my-orgs", () => ({
  useMyOrgs: () => ({ data: undefined, isLoading: false, isError: false }),
}));

describe("AppLayout", () => {
  it("shows a Back button in the header on a cocktail sub-route, and it navigates back", async () => {
    usePathnameMock.mockReturnValue("/cocktails/11111111-1111-4111-8111-111111111111/edit");
    const user = userEvent.setup();
    render(
      <AppLayout>
        <div />
      </AppLayout>,
    );

    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(backMock).toHaveBeenCalledTimes(1);
  });

  it("shows the Back button on the create-cocktail screen too", () => {
    usePathnameMock.mockReturnValue("/cocktails/new");
    render(
      <AppLayout>
        <div />
      </AppLayout>,
    );

    expect(screen.getByRole("button", { name: "Back" })).toBeVisible();
  });

  it("hides the Back button on the primary BottomNav destinations", () => {
    for (const pathname of ["/", "/cocktails", "/orgs", "/profile"]) {
      usePathnameMock.mockReturnValue(pathname);
      const { unmount } = render(
        <AppLayout>
          <div />
        </AppLayout>,
      );

      expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
      unmount();
    }
  });
});
