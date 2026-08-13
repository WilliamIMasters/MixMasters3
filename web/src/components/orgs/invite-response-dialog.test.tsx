import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { InviteResponseDialog } from "./invite-response-dialog";

type PendingInvite = components["schemas"]["PendingInviteResponse"];

const { useAcceptInviteMock, useDeclineInviteMock, acceptMutateMock, declineMutateMock, onOpenChangeMock } = vi.hoisted(
  () => ({
    useAcceptInviteMock: vi.fn(),
    useDeclineInviteMock: vi.fn(),
    acceptMutateMock: vi.fn(),
    declineMutateMock: vi.fn(),
    onOpenChangeMock: vi.fn(),
  })
);

vi.mock("@/hooks/use-accept-invite", () => ({ useAcceptInvite: useAcceptInviteMock }));
vi.mock("@/hooks/use-decline-invite", () => ({ useDeclineInvite: useDeclineInviteMock }));

const INVITE: PendingInvite = {
  id: "inv-1",
  org_id: "org-1",
  org_name: "Test Bar",
  invited_by_username: "alice",
  created_at: "2026-01-01T00:00:00Z",
};

describe("InviteResponseDialog", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    acceptMutateMock.mockReset();
    declineMutateMock.mockReset();
    onOpenChangeMock.mockReset();
    useAcceptInviteMock.mockReturnValue({ mutate: acceptMutateMock, isPending: false, isError: false, error: null });
    useDeclineInviteMock.mockReturnValue({ mutate: declineMutateMock, isPending: false, isError: false, error: null });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
  });

  it("shows the org name and inviter, with no role shown", () => {
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    expect(screen.getByRole("heading", { name: "Test Bar" })).toBeVisible();
    expect(screen.getByText("Invited by alice")).toBeVisible();
    expect(screen.queryByText(/bartender/i)).not.toBeInTheDocument();
  });

  it("accepts the invite and closes the dialog on success", async () => {
    acceptMutateMock.mockImplementation((_id: string, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    await user.click(screen.getByRole("button", { name: "Accept" }));

    expect(acceptMutateMock).toHaveBeenCalledWith("inv-1", { onSuccess: expect.any(Function) });
    expect(onOpenChangeMock).toHaveBeenCalledWith(false);
  });

  it("declines the invite and closes the dialog on success", async () => {
    declineMutateMock.mockImplementation((_id: string, { onSuccess }: { onSuccess: () => void }) => onSuccess());
    const user = userEvent.setup();
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    await user.click(screen.getByRole("button", { name: "Decline" }));

    expect(declineMutateMock).toHaveBeenCalledWith("inv-1", { onSuccess: expect.any(Function) });
    expect(onOpenChangeMock).toHaveBeenCalledWith(false);
  });

  it("shows an inline error instead of closing when accept fails", () => {
    useAcceptInviteMock.mockReturnValue({
      mutate: acceptMutateMock,
      isPending: false,
      isError: true,
      error: new Error("invite already actioned"),
    });
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    expect(screen.getByText("invite already actioned")).toBeVisible();
    expect(onOpenChangeMock).not.toHaveBeenCalled();
  });

  it("shows an inline error instead of closing when decline fails", () => {
    useDeclineInviteMock.mockReturnValue({
      mutate: declineMutateMock,
      isPending: false,
      isError: true,
      error: new Error("invite already actioned"),
    });
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    expect(screen.getByText("invite already actioned")).toBeVisible();
  });

  it("disables both actions while a response is pending", () => {
    useAcceptInviteMock.mockReturnValue({ mutate: acceptMutateMock, isPending: true, isError: false, error: null });
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    expect(screen.getByRole("button", { name: "Accepting…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
  });

  it("disables both actions and shows an inline offline notice when offline", () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    render(<InviteResponseDialog invite={INVITE} open onOpenChange={onOpenChangeMock} />);

    expect(screen.getByRole("button", { name: "Accept" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decline" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
  });
});
