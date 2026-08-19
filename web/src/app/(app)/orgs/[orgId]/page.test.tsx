import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import OrgDetailPage from "./page";

type OrgDetail = components["schemas"]["OrgDetailResponse"];

const {
  useOrgDetailMock,
  setCurrentOrgIdMock,
  replaceMock,
  searchParamsMock,
  memberInviteBarMock,
  memberListMock,
  createMenuButtonMock,
  menuListMock,
} = vi.hoisted(() => ({
  useOrgDetailMock: vi.fn(),
  setCurrentOrgIdMock: vi.fn(),
  replaceMock: vi.fn(),
  searchParamsMock: { get: vi.fn() },
  memberInviteBarMock: vi.fn<(props: unknown) => ReactElement>(() => <div>MemberInviteBar</div>),
  memberListMock: vi.fn<(props: unknown) => ReactElement>(() => <div>MemberList</div>),
  createMenuButtonMock: vi.fn<(props: unknown) => ReactElement>(() => <div>CreateMenuButton</div>),
  menuListMock: vi.fn<(props: unknown) => ReactElement>(() => <div>MenuList</div>),
}));

vi.mock("next/navigation", () => ({
  useParams: () => ({ orgId: "org-1" }),
  usePathname: () => "/orgs/org-1",
  useRouter: () => ({ replace: replaceMock }),
  useSearchParams: () => searchParamsMock,
}));

vi.mock("@/hooks/use-org-detail", () => ({ useOrgDetail: useOrgDetailMock }));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { setCurrentOrgId: typeof setCurrentOrgIdMock }) => unknown) =>
    selector({ setCurrentOrgId: setCurrentOrgIdMock }),
}));

vi.mock("@/components/orgs/member-invite-bar", () => ({
  MemberInviteBar: (props: unknown) => memberInviteBarMock(props),
}));

vi.mock("@/components/orgs/member-list", () => ({
  MemberList: (props: unknown) => memberListMock(props),
}));

vi.mock("@/components/orgs/create-menu-button", () => ({
  CreateMenuButton: (props: unknown) => createMenuButtonMock(props),
}));

vi.mock("@/components/orgs/menu-list", () => ({
  MenuList: (props: unknown) => menuListMock(props),
}));

function org(overrides: Partial<OrgDetail> = {}): OrgDetail {
  return {
    id: "org-1",
    name: "Downtown Bar",
    description: "A bar",
    invite_code: "ABC123",
    created_at: "2026-01-01T00:00:00Z",
    owner_id: "owner-1",
    member_count: 8,
    menu_count: 3,
    unassigned_cocktail_count: 0,
    ...overrides,
  };
}

describe("OrgDetailPage", () => {
  beforeEach(() => {
    setCurrentOrgIdMock.mockReset();
    replaceMock.mockReset();
    memberInviteBarMock.mockClear();
    memberListMock.mockClear();
    createMenuButtonMock.mockClear();
    menuListMock.mockClear();
    searchParamsMock.get.mockReset();
    searchParamsMock.get.mockReturnValue(null);
  });

  it("shows a loading state", () => {
    useOrgDetailMock.mockReturnValue({
      org: null,
      isLoading: true,
      isError: false,
      isServingFromCache: false,
      isReady: false,
    });
    render(<OrgDetailPage />);

    expect(screen.getByRole("status", { name: "Loading org" })).toBeVisible();
  });

  it("shows an error state", () => {
    useOrgDetailMock.mockReturnValue({
      org: null,
      isLoading: false,
      isError: true,
      isServingFromCache: false,
      isReady: false,
    });
    render(<OrgDetailPage />);

    expect(screen.getByText(/couldn.?t load this org/i)).toBeVisible();
  });

  it("sets currentOrgId to the viewed org unconditionally on mount", () => {
    useOrgDetailMock.mockReturnValue({
      org: org(),
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgDetailPage />);

    expect(setCurrentOrgIdMock).toHaveBeenCalledWith("org-1");
  });

  it("renders the header and defaults to the Members tab", () => {
    useOrgDetailMock.mockReturnValue({
      org: org(),
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgDetailPage />);

    expect(screen.getByRole("heading", { name: "Downtown Bar" })).toBeVisible();
    expect(screen.getByText("MemberInviteBar")).toBeVisible();
    expect(screen.getByText("MemberList")).toBeVisible();
  });

  it("passes the org's owner_id down to MemberList", () => {
    useOrgDetailMock.mockReturnValue({
      org: org({ owner_id: "owner-99" }),
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgDetailPage />);

    expect(memberListMock).toHaveBeenCalledWith(expect.objectContaining({ orgId: "org-1", ownerId: "owner-99" }));
  });

  it("renders the Create Menu action and menu list when ?tab=menus", () => {
    searchParamsMock.get.mockReturnValue("menus");
    useOrgDetailMock.mockReturnValue({
      org: org(),
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgDetailPage />);

    expect(screen.getByText("CreateMenuButton")).toBeVisible();
    expect(screen.getByText("MenuList")).toBeVisible();
    expect(menuListMock).toHaveBeenCalledWith(expect.objectContaining({ orgId: "org-1", unassignedCount: 0 }));
  });

  it("passes the org's unassigned_cocktail_count down to MenuList", () => {
    searchParamsMock.get.mockReturnValue("menus");
    useOrgDetailMock.mockReturnValue({
      org: org({ unassigned_cocktail_count: 4 }),
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<OrgDetailPage />);

    expect(menuListMock).toHaveBeenCalledWith(expect.objectContaining({ unassignedCount: 4 }));
  });

  it("navigates to ?tab=menus when the Menus tab is clicked", async () => {
    useOrgDetailMock.mockReturnValue({
      org: org(),
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    const user = userEvent.setup();
    render(<OrgDetailPage />);

    await user.click(screen.getByRole("tab", { name: "Menus" }));

    expect(replaceMock).toHaveBeenCalledWith("/orgs/org-1?tab=menus");
  });

  it("renders the cached header immediately when offline instead of a skeleton or error", () => {
    useOrgDetailMock.mockReturnValue({
      org: org(),
      isLoading: false,
      isError: true,
      isServingFromCache: true,
      isReady: true,
    });
    render(<OrgDetailPage />);

    expect(screen.getByRole("heading", { name: "Downtown Bar" })).toBeVisible();
    expect(screen.queryByRole("status", { name: "Loading org" })).not.toBeInTheDocument();
    expect(screen.queryByText(/couldn.?t load this org/i)).not.toBeInTheDocument();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
  });
});
