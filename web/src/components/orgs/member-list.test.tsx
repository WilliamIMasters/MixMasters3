import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MemberList } from "./member-list";

const { useOrgMembers, useOrgPendingInvites, useAuthStore, memberRowMock } = vi.hoisted(() => ({
  useOrgMembers: vi.fn(),
  useOrgPendingInvites: vi.fn(),
  useAuthStore: vi.fn(),
  memberRowMock: vi.fn(
    (props: { member: { user_id: string } }): ReactElement => <div>{props.member.user_id}</div>,
  ),
}));

vi.mock("@/hooks/use-org-members", () => ({ useOrgMembers }));
vi.mock("@/hooks/use-org-pending-invites", () => ({ useOrgPendingInvites }));
vi.mock("@/lib/auth-store", () => ({ useAuthStore }));
vi.mock("@/components/orgs/member-list-row", () => ({
  MemberListRow: (props: { member: { user_id: string } }) => memberRowMock(props),
}));

const MEMBERS = Array.from({ length: 3 }, (_, i) => ({
  user_id: `u${i}`,
  role: "bartender",
  joined_at: "2026-01-01T00:00:00Z",
}));

describe("MemberList", () => {
  beforeEach(() => {
    memberRowMock.mockClear();
    useAuthStore.mockImplementation((selector: (s: { user: { id: string } | null }) => unknown) =>
      selector({ user: { id: "viewer-1" } }),
    );
    useOrgPendingInvites.mockReturnValue({ data: [] });
  });

  it("shows a loading state", () => {
    useOrgMembers.mockReturnValue({
      members: [],
      isLoading: true,
      isError: false,
      isServingFromCache: false,
      isReady: false,
    });
    render(<MemberList orgId="org-1" ownerId="owner-1" />);

    expect(screen.getByRole("status", { name: "Loading members" })).toBeVisible();
  });

  it("shows an error state", () => {
    useOrgMembers.mockReturnValue({
      members: [],
      isLoading: false,
      isError: true,
      isServingFromCache: false,
      isReady: false,
    });
    render(<MemberList orgId="org-1" ownerId="owner-1" />);

    expect(screen.getByText("Couldn't load members.")).toBeVisible();
  });

  it("renders one row per member", () => {
    useOrgMembers.mockReturnValue({
      members: MEMBERS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MemberList orgId="org-1" ownerId="owner-1" />);

    expect(memberRowMock).toHaveBeenCalledTimes(3);
  });

  it("marks the row matching the org's owner_id as isOwner", () => {
    useOrgMembers.mockReturnValue({
      members: MEMBERS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MemberList orgId="org-1" ownerId="u1" />);

    expect(memberRowMock).toHaveBeenCalledWith(
      expect.objectContaining({ member: expect.objectContaining({ user_id: "u1" }), isOwner: true }),
    );
    expect(memberRowMock).toHaveBeenCalledWith(
      expect.objectContaining({ member: expect.objectContaining({ user_id: "u0" }), isOwner: false }),
    );
  });

  it("passes viewerIsOwner true only when the signed-in user matches owner_id", () => {
    useOrgMembers.mockReturnValue({
      members: MEMBERS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    useAuthStore.mockImplementation((selector: (s: { user: { id: string } | null }) => unknown) =>
      selector({ user: { id: "u1" } }),
    );
    render(<MemberList orgId="org-1" ownerId="u1" />);

    expect(memberRowMock).toHaveBeenCalledWith(expect.objectContaining({ viewerIsOwner: true }));
  });

  it("appends Pending rows for outstanding invites, below the real members", () => {
    useOrgMembers.mockReturnValue({
      members: MEMBERS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    useOrgPendingInvites.mockReturnValue({
      data: [{ id: "inv-1", invited_user_id: "u9", invited_username: "carol", created_at: "t" }],
    });
    render(<MemberList orgId="org-1" ownerId="u1" />);

    expect(screen.getByText("carol")).toBeVisible();
    expect(screen.getAllByText("Pending")).toHaveLength(1);
  });

  it("disables Prev on the first page and paginates forward on Next", async () => {
    useOrgMembers.mockReturnValue({
      members: MEMBERS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    const user = userEvent.setup();
    render(<MemberList orgId="org-1" ownerId="u1" />);

    expect(screen.getByRole("button", { name: "Prev" })).toBeDisabled();
    // Fewer than 20 members returned -- no next page.
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next" }));
    // Disabled button clicks are no-ops; still page 1.
    expect(screen.getByText("Page 1")).toBeVisible();
  });

  it("enables Next when a full page of members comes back", async () => {
    const fullPage = Array.from({ length: 20 }, (_, i) => ({
      user_id: `u${i}`,
      role: "bartender",
      joined_at: "2026-01-01T00:00:00Z",
    }));
    useOrgMembers.mockReturnValue({
      members: fullPage,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    const user = userEvent.setup();
    render(<MemberList orgId="org-1" ownerId="u1" />);

    const nextButton = screen.getByRole("button", { name: "Next" });
    expect(nextButton).toBeEnabled();

    await user.click(nextButton);
    expect(screen.getByText("Page 2")).toBeVisible();
    expect(useOrgMembers).toHaveBeenCalledWith("org-1", 2);
  });

  it("shows cached members immediately when offline instead of a skeleton or error, with Next disabled", () => {
    // Page-1-only cache constraint (orgs-ui-design.md §6): once genuinely
    // offline, the cached page renders, but pagination beyond it is
    // disabled -- there's nothing to page into.
    useOrgMembers.mockReturnValue({
      members: MEMBERS,
      isLoading: false,
      isError: true,
      isServingFromCache: true,
      isReady: true,
    });
    render(<MemberList orgId="org-1" ownerId="u1" />);

    expect(screen.queryByRole("status", { name: "Loading members" })).not.toBeInTheDocument();
    expect(screen.queryByText("Couldn't load members.")).not.toBeInTheDocument();
    expect(memberRowMock).toHaveBeenCalledTimes(3);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
  });
});
