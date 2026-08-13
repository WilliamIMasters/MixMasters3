import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";

import type { components } from "@/generated";

import { InviteNotificationCard } from "./invite-notification-card";

type PendingInvite = components["schemas"]["PendingInviteResponse"];

const INVITE: PendingInvite = {
  id: "inv-1",
  org_id: "org-1",
  org_name: "Test Bar",
  invited_by_username: "alice",
  created_at: "2026-01-01T00:00:00Z",
};

function renderWithClient(ui: ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe("InviteNotificationCard", () => {
  it("shows the inviting org's name and who invited", () => {
    renderWithClient(<InviteNotificationCard invite={INVITE} />);

    expect(screen.getByText("Test Bar")).toBeVisible();
    expect(screen.getByText("Invited by alice")).toBeVisible();
  });

  it("does not render the response dialog until clicked", () => {
    renderWithClient(<InviteNotificationCard invite={INVITE} />);

    expect(screen.queryByRole("button", { name: "Accept" })).not.toBeInTheDocument();
  });

  it("opens the response dialog on click without navigating away", async () => {
    const user = userEvent.setup();
    renderWithClient(<InviteNotificationCard invite={INVITE} />);

    await user.click(screen.getByRole("button", { name: /Test Bar/ }));

    expect(screen.getByRole("button", { name: "Accept" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Decline" })).toBeVisible();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
});
