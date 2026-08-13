import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { components } from "@/generated";

import { TransferOwnershipDialog } from "./transfer-ownership-dialog";

type OrgMember = components["schemas"]["OrgMemberResponse"];

const { useTransferOwnership, mutateMock, resetMock } = vi.hoisted(() => ({
  useTransferOwnership: vi.fn(),
  mutateMock: vi.fn(),
  resetMock: vi.fn(),
}));

vi.mock("@/hooks/use-transfer-ownership", () => ({ useTransferOwnership }));

function member(overrides: Partial<OrgMember> = {}): OrgMember {
  return { user_id: "u2", role: "bartender", joined_at: "2026-01-01T00:00:00Z", ...overrides };
}

describe("TransferOwnershipDialog", () => {
  let originalOnLine: boolean;

  beforeEach(() => {
    originalOnLine = navigator.onLine;
    mutateMock.mockReset();
    resetMock.mockReset();
    useTransferOwnership.mockReturnValue({
      mutate: mutateMock,
      reset: resetMock,
      isPending: false,
      isError: false,
      error: undefined,
    });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "onLine", { value: originalOnLine, configurable: true });
  });

  it("shows a Make Owner trigger", () => {
    render(<TransferOwnershipDialog orgId="org-1" member={member()} />);

    expect(screen.getByRole("button", { name: "Make Owner" })).toBeVisible();
  });

  it("requires a confirmation step before transferring", async () => {
    const user = userEvent.setup();
    render(<TransferOwnershipDialog orgId="org-1" member={member()} />);

    await user.click(screen.getByRole("button", { name: "Make Owner" }));

    expect(screen.getByRole("heading", { name: "Transfer ownership?" })).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();
  });

  it("mentions the promotion when the recipient isn't already a manager", async () => {
    const user = userEvent.setup();
    render(<TransferOwnershipDialog orgId="org-1" member={member({ role: "bartender" })} />);

    await user.click(screen.getByRole("button", { name: "Make Owner" }));

    expect(screen.getByText(/promoted to manager/)).toBeVisible();
  });

  it("does not mention a promotion when the recipient is already a manager", async () => {
    const user = userEvent.setup();
    render(<TransferOwnershipDialog orgId="org-1" member={member({ role: "manager" })} />);

    await user.click(screen.getByRole("button", { name: "Make Owner" }));

    expect(screen.queryByText(/promoted to manager/)).not.toBeInTheDocument();
  });

  it("calls the mutation with the member's user id on confirm", async () => {
    const user = userEvent.setup();
    render(<TransferOwnershipDialog orgId="org-1" member={member({ user_id: "u2" })} />);

    await user.click(screen.getByRole("button", { name: "Make Owner" }));
    await user.click(screen.getByRole("button", { name: "Transfer ownership" }));

    expect(mutateMock).toHaveBeenCalledWith("u2", { onSuccess: expect.any(Function) });
  });

  it("shows the mutation's error inline on failure", async () => {
    useTransferOwnership.mockReturnValue({
      mutate: mutateMock,
      reset: resetMock,
      isPending: false,
      isError: true,
      error: new Error("caller is not the owner"),
    });
    const user = userEvent.setup();
    render(<TransferOwnershipDialog orgId="org-1" member={member()} />);

    await user.click(screen.getByRole("button", { name: "Make Owner" }));

    expect(screen.getByText("caller is not the owner")).toBeVisible();
  });

  it("disables the confirm action and shows an inline offline notice when offline", async () => {
    Object.defineProperty(navigator, "onLine", { value: false, configurable: true });
    const user = userEvent.setup();
    render(<TransferOwnershipDialog orgId="org-1" member={member()} />);

    await user.click(screen.getByRole("button", { name: "Make Owner" }));

    expect(screen.getByRole("button", { name: "Transfer ownership" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
    expect(mutateMock).not.toHaveBeenCalled();
  });
});
