import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import MyOrgsPage from "./page";

const { useMyOrgsMock } = vi.hoisted(() => ({ useMyOrgsMock: vi.fn() }));

vi.mock("@/hooks/use-my-orgs", () => ({
  useMyOrgs: useMyOrgsMock,
}));

describe("MyOrgsPage", () => {
  it("shows a loading state", () => {
    useMyOrgsMock.mockReturnValue({ data: undefined, isLoading: true, isError: false });
    render(<MyOrgsPage />);

    expect(screen.getByRole("status", { name: "Loading orgs" })).toBeVisible();
  });

  it("shows an empty state when the user belongs to no orgs", () => {
    useMyOrgsMock.mockReturnValue({ data: [], isLoading: false, isError: false });
    render(<MyOrgsPage />);

    expect(screen.getByText("You're not part of any org yet.")).toBeVisible();
  });

  it("lists every org with its role", () => {
    useMyOrgsMock.mockReturnValue({
      data: [
        { org_id: "org-1", org_name: "Downtown Bar", role: "manager" },
        { org_id: "org-2", org_name: "Uptown Lounge", role: "bartender" },
      ],
      isLoading: false,
      isError: false,
    });
    render(<MyOrgsPage />);

    expect(screen.getByText("Downtown Bar")).toBeVisible();
    expect(screen.getByText("Manager")).toBeVisible();
    expect(screen.getByText("Uptown Lounge")).toBeVisible();
    expect(screen.getByText("Bartender")).toBeVisible();
  });

  it("shows an error state", () => {
    useMyOrgsMock.mockReturnValue({ data: undefined, isLoading: false, isError: true });
    render(<MyOrgsPage />);

    expect(screen.getByText("Couldn't load your orgs.")).toBeVisible();
  });
});
