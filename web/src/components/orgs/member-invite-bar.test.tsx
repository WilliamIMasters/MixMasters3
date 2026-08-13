import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MemberInviteBar } from "./member-invite-bar";

const { useCurrentRole, useCreateInvite, mutateMock } = vi.hoisted(() => ({
  useCurrentRole: vi.fn(),
  useCreateInvite: vi.fn(),
  mutateMock: vi.fn(),
}));

vi.mock("@/hooks/use-current-role", () => ({ useCurrentRole }));
vi.mock("@/hooks/use-create-invite", () => ({ useCreateInvite }));

describe("MemberInviteBar", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    mutateMock.mockReset();
    useCreateInvite.mockReturnValue({ mutate: mutateMock, isPending: false, isError: false, error: undefined });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
  });

  it("is entirely absent for a non-manager (bartender)", () => {
    useCurrentRole.mockReturnValue("bartender");
    render(<MemberInviteBar orgId="org-1" />);

    expect(screen.queryByLabelText("Invite by email")).not.toBeInTheDocument();
  });

  it("is entirely absent for a supervisor", () => {
    useCurrentRole.mockReturnValue("supervisor");
    render(<MemberInviteBar orgId="org-1" />);

    expect(screen.queryByLabelText("Invite by email")).not.toBeInTheDocument();
  });

  it("renders the email input and Send Invite button for a manager", () => {
    useCurrentRole.mockReturnValue("manager");
    render(<MemberInviteBar orgId="org-1" />);

    expect(screen.getByLabelText("Invite by email")).toBeVisible();
    expect(screen.getByRole("button", { name: "Send Invite" })).toBeVisible();
  });

  it("submits the trimmed email", async () => {
    useCurrentRole.mockReturnValue("manager");
    const user = userEvent.setup();
    render(<MemberInviteBar orgId="org-1" />);

    await user.type(screen.getByLabelText("Invite by email"), "new@example.com");
    await user.click(screen.getByRole("button", { name: "Send Invite" }));

    expect(mutateMock).toHaveBeenCalledWith("new@example.com", { onSuccess: expect.any(Function) });
  });

  it("shows the mutation's error inline on failure", () => {
    useCurrentRole.mockReturnValue("manager");
    useCreateInvite.mockReturnValue({
      mutate: mutateMock,
      isPending: false,
      isError: true,
      error: new Error("already a member"),
    });
    render(<MemberInviteBar orgId="org-1" />);

    expect(screen.getByText("already a member")).toBeVisible();
  });

  it("disables Send Invite and shows an inline offline notice when offline", async () => {
    useCurrentRole.mockReturnValue("manager");
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const user = userEvent.setup();
    render(<MemberInviteBar orgId="org-1" />);

    await user.type(screen.getByLabelText("Invite by email"), "new@example.com");

    expect(screen.getByRole("button", { name: "Send Invite" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();
  });
});
