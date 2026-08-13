import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import OrgsPage from "./page";

const {
  useOrgsSummaryMock,
  useMyInvitesMock,
  useCreateOrgMock,
  useAcceptInviteMock,
  useDeclineInviteMock,
} = vi.hoisted(() => ({
  useOrgsSummaryMock: vi.fn(),
  useMyInvitesMock: vi.fn(),
  useCreateOrgMock: vi.fn(),
  useAcceptInviteMock: vi.fn(),
  useDeclineInviteMock: vi.fn(),
}));

vi.mock("@/hooks/use-orgs-summary", () => ({ useOrgsSummary: useOrgsSummaryMock }));
vi.mock("@/hooks/use-my-invites", () => ({ useMyInvites: useMyInvitesMock }));
vi.mock("@/hooks/use-create-org", () => ({ useCreateOrg: useCreateOrgMock }));
vi.mock("@/hooks/use-accept-invite", () => ({ useAcceptInvite: useAcceptInviteMock }));
vi.mock("@/hooks/use-decline-invite", () => ({ useDeclineInvite: useDeclineInviteMock }));

describe("OrgsPage", () => {
  beforeEach(() => {
    useCreateOrgMock.mockReturnValue({ mutate: vi.fn(), isPending: false, isError: false, error: null, reset: vi.fn() });
    useAcceptInviteMock.mockReturnValue({ mutate: vi.fn(), isPending: false, isError: false, error: null });
    useDeclineInviteMock.mockReturnValue({ mutate: vi.fn(), isPending: false, isError: false, error: null });
    useMyInvitesMock.mockReturnValue({ data: [], isLoading: false, isError: false });
  });

  it("always shows the Create Org header action", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgsPage />);

    expect(screen.getByRole("button", { name: "Create org" })).toBeVisible();
  });

  it("shows a loading state", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [],
      isLoading: true,
      isError: false,
      isServingFromCache: false,
      isReady: false,
    });
    render(<OrgsPage />);

    expect(screen.getByRole("status", { name: "Loading orgs" })).toBeVisible();
  });

  it("shows an error state", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [],
      isLoading: false,
      isError: true,
      isServingFromCache: false,
      isReady: false,
    });
    render(<OrgsPage />);

    expect(screen.getByText("Couldn't load your orgs.")).toBeVisible();
  });

  it("lists every org with its role, member count, and menu count", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [
        { org_id: "org-1", org_name: "Downtown Bar", role: "manager", member_count: 8, menu_count: 3 },
        { org_id: "org-2", org_name: "Uptown Lounge", role: "bartender", member_count: 2, menu_count: 1 },
      ],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgsPage />);

    expect(screen.getByText("Downtown Bar")).toBeVisible();
    expect(screen.getByText("8 members")).toBeVisible();
    expect(screen.getByText("3 menus")).toBeVisible();
    expect(screen.getByText("Uptown Lounge")).toBeVisible();
    expect(screen.getByText("2 members")).toBeVisible();
    expect(screen.getByText("1 menu")).toBeVisible();
  });

  it("shows pending invite cards above the org grid", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [{ org_id: "org-1", org_name: "Downtown Bar", role: "manager", member_count: 8, menu_count: 3 }],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    useMyInvitesMock.mockReturnValue({
      data: [{ id: "inv-1", org_id: "org-3", org_name: "Speakeasy", invited_by_username: "sam", created_at: "t" }],
      isLoading: false,
      isError: false,
    });
    render(<OrgsPage />);

    expect(screen.getByText("Speakeasy")).toBeVisible();
    expect(screen.getByText("Invited by sam")).toBeVisible();
    expect(screen.getByText("Downtown Bar")).toBeVisible();
  });

  it("shows the no-orgs-no-invites empty state with a Create Org CTA", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    useMyInvitesMock.mockReturnValue({ data: [], isLoading: false, isError: false });
    render(<OrgsPage />);

    expect(screen.getByText("You're not part of any orgs yet.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Create your first org" })).toBeVisible();
  });

  it("shows the pending-invites-only empty state without a second Create Org CTA", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    useMyInvitesMock.mockReturnValue({
      data: [{ id: "inv-1", org_id: "org-3", org_name: "Speakeasy", invited_by_username: "sam", created_at: "t" }],
      isLoading: false,
      isError: false,
    });
    render(<OrgsPage />);

    expect(screen.getByText("Speakeasy")).toBeVisible();
    expect(screen.getByText("You'll see your orgs here once you accept an invite above.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Create your first org" })).not.toBeInTheDocument();
    // Only the always-visible header action remains -- no second CTA per §2.5.
    expect(screen.getAllByRole("button", { name: "Create org" })).toHaveLength(1);
  });

  it("does not show either empty state while invites are still loading", () => {
    useOrgsSummaryMock.mockReturnValue({
      orgs: [],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    useMyInvitesMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    render(<OrgsPage />);

    expect(screen.queryByText("You're not part of any orgs yet.")).not.toBeInTheDocument();
    expect(
      screen.queryByText("You'll see your orgs here once you accept an invite above.")
    ).not.toBeInTheDocument();
  });

  it("renders cached orgs immediately when offline instead of a skeleton or error", () => {
    // orgs-ui-design.md §2.2/§6: once genuinely offline (a failed fetch with
    // a Dexie cache to fall back to), the page shows the cached org grid,
    // not the loading skeleton or the "couldn't load" error text.
    useOrgsSummaryMock.mockReturnValue({
      orgs: [{ org_id: "org-1", org_name: "Downtown Bar", role: "manager", member_count: 8, menu_count: 3 }],
      isLoading: false,
      isError: true,
      isServingFromCache: true,
      isReady: true,
    });
    render(<OrgsPage />);

    expect(screen.getByText("Downtown Bar")).toBeVisible();
    expect(screen.queryByRole("status", { name: "Loading orgs" })).not.toBeInTheDocument();
    expect(screen.queryByText("Couldn't load your orgs.")).not.toBeInTheDocument();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
  });
});
