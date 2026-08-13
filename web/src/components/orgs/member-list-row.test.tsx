import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { MemberListRow } from "./member-list-row";

type OrgMember = components["schemas"]["MemberListItemResponse"];

const {
  useCurrentRole,
  useUpdateMemberRole,
  useRemoveMember,
  updateRoleMutateMock,
  removeMemberMutateMock,
  transferDialogMock,
} = vi.hoisted(() => ({
  useCurrentRole: vi.fn(),
  useUpdateMemberRole: vi.fn(),
  useRemoveMember: vi.fn(),
  updateRoleMutateMock: vi.fn(),
  removeMemberMutateMock: vi.fn(),
  transferDialogMock: vi.fn<(props: unknown) => ReactElement>(() => <button>Make Owner</button>),
}));

vi.mock("@/hooks/use-current-role", () => ({ useCurrentRole }));
vi.mock("@/hooks/use-update-member-role", () => ({ useUpdateMemberRole }));
vi.mock("@/hooks/use-remove-member", () => ({ useRemoveMember }));
vi.mock("@/components/orgs/transfer-ownership-dialog", () => ({
  TransferOwnershipDialog: (props: unknown) => transferDialogMock(props),
}));

function member(overrides: Partial<OrgMember> = {}): OrgMember {
  return {
    user_id: "u2",
    username: "membertwo",
    role: "bartender",
    joined_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("MemberListRow", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    updateRoleMutateMock.mockReset();
    removeMemberMutateMock.mockReset();
    transferDialogMock.mockClear();
    useUpdateMemberRole.mockReturnValue({ mutate: updateRoleMutateMock, isPending: false });
    useRemoveMember.mockReturnValue({ mutate: removeMemberMutateMock, isPending: false });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
  });

  it("shows the username and join date for every viewer", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(screen.getByText("membertwo")).toBeVisible();
    expect(screen.queryByText("u2")).not.toBeInTheDocument();
    expect(screen.getByText(/Joined/)).toBeVisible();
  });

  it("exposes the user id via a data attribute, independent of the display text", () => {
    useCurrentRole.mockReturnValue("bartender");
    const { container } = render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(container.querySelector('[data-user-id="u2"]')).not.toBeNull();
  });

  it("highlights the current user's own row", () => {
    useCurrentRole.mockReturnValue("bartender");
    const { container } = render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser />,
    );

    expect(container.querySelector('[data-user-id="u2"]')).toHaveClass("bg-muted/50");
  });

  it("does not highlight another member's row", () => {
    useCurrentRole.mockReturnValue("bartender");
    const { container } = render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(container.querySelector('[data-user-id="u2"]')).not.toHaveClass("bg-muted/50");
  });

  it("shows a static role badge, not an editable control, for a non-manager viewer", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(
      <MemberListRow
        orgId="org-1"
        member={member({ role: "supervisor" })}
        isOwner={false}
        viewerIsOwner={false}
        isCurrentUser={false}
      />,
    );

    expect(screen.getByText("Supervisor")).toBeVisible();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("shows an editable role Select for a manager viewer on a non-owner row", () => {
    useCurrentRole.mockReturnValue("manager");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(screen.getByRole("combobox", { name: "Role for membertwo" })).toBeEnabled();
  });

  it("shows an enabled Remove button for a manager viewer on a non-owner row", () => {
    useCurrentRole.mockReturnValue("manager");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(screen.getByRole("button", { name: "Remove" })).toBeEnabled();
  });

  it("calls removeMember with the user id when Remove is clicked", async () => {
    useCurrentRole.mockReturnValue("manager");
    const user = userEvent.setup();
    render(
      <MemberListRow
        orgId="org-1"
        member={member({ user_id: "u9" })}
        isOwner={false}
        viewerIsOwner={false}
        isCurrentUser={false}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Remove" }));
    expect(removeMemberMutateMock).toHaveBeenCalledWith("u9");
  });

  it("hides the role Select and Remove button entirely for a non-manager, even on the owner's row", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(<MemberListRow orgId="org-1" member={member()} isOwner viewerIsOwner={false} isCurrentUser={false} />);

    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Remove" })).not.toBeInTheDocument();
  });

  it("shows the Owner badge on the owner's row", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(<MemberListRow orgId="org-1" member={member()} isOwner viewerIsOwner={false} isCurrentUser={false} />);

    expect(screen.getByText("Owner")).toBeVisible();
  });

  it("disables the role control and Remove button on the owner's row for a manager viewer", () => {
    useCurrentRole.mockReturnValue("manager");
    render(<MemberListRow orgId="org-1" member={member()} isOwner viewerIsOwner={false} isCurrentUser={false} />);

    expect(screen.getByRole("combobox", { name: "Role for membertwo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled();
  });

  it("does not call the mutations from the owner row's disabled controls", async () => {
    useCurrentRole.mockReturnValue("manager");
    render(<MemberListRow orgId="org-1" member={member()} isOwner viewerIsOwner={false} isCurrentUser={false} />);

    expect(updateRoleMutateMock).not.toHaveBeenCalled();
    expect(removeMemberMutateMock).not.toHaveBeenCalled();
  });

  it("shows Make Owner on a non-owner row when the viewer is the owner", () => {
    useCurrentRole.mockReturnValue("manager");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner isCurrentUser={false} />,
    );

    expect(transferDialogMock).toHaveBeenCalled();
  });

  it("does not show Make Owner on the owner's own row, even when the viewer is the owner", () => {
    useCurrentRole.mockReturnValue("manager");
    render(<MemberListRow orgId="org-1" member={member()} isOwner viewerIsOwner isCurrentUser={false} />);

    expect(transferDialogMock).not.toHaveBeenCalled();
  });

  it("does not show Make Owner when the viewer isn't the owner", () => {
    useCurrentRole.mockReturnValue("manager");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(transferDialogMock).not.toHaveBeenCalled();
  });

  it("disables the role control and Remove button on a non-owner row when offline", () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    useCurrentRole.mockReturnValue("manager");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(screen.getByRole("combobox", { name: "Role for membertwo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled();
  });

  it("does not call the mutations from a non-owner row's offline-disabled controls", async () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    useCurrentRole.mockReturnValue("manager");
    render(
      <MemberListRow orgId="org-1" member={member()} isOwner={false} viewerIsOwner={false} isCurrentUser={false} />,
    );

    expect(updateRoleMutateMock).not.toHaveBeenCalled();
    expect(removeMemberMutateMock).not.toHaveBeenCalled();
  });

  it("keeps the owner-row restriction in effect even when offline (ownership tooltip, not the offline one)", () => {
    // Both conditions can independently disable the control; on the
    // owner's own row the ownership restriction applies regardless of
    // connectivity, so its tooltip copy should win, not the offline one.
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    useCurrentRole.mockReturnValue("manager");
    render(<MemberListRow orgId="org-1" member={member()} isOwner viewerIsOwner={false} isCurrentUser={false} />);

    expect(screen.getByRole("combobox", { name: "Role for membertwo" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Remove" })).toBeDisabled();
  });
});
