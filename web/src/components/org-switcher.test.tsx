import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OrgSwitcher } from "./org-switcher";

const { useMyOrgs, setCurrentOrgId } = vi.hoisted(() => ({
  useMyOrgs: vi.fn(),
  setCurrentOrgId: vi.fn(),
}));

vi.mock("@/hooks/use-my-orgs", () => ({ useMyOrgs }));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { currentOrgId: string | null; setCurrentOrgId: typeof setCurrentOrgId }) => unknown) =>
    selector({ currentOrgId: "org-1", setCurrentOrgId }),
}));

describe("OrgSwitcher", () => {
  it("renders nothing while loading or with no memberships", () => {
    useMyOrgs.mockReturnValue({ data: [], isLoading: false });
    const { container } = render(<OrgSwitcher />);
    expect(container).toBeEmptyDOMElement();
  });

  it("displays the selected org's name, not its id, in the trigger", () => {
    useMyOrgs.mockReturnValue({
      data: [
        { org_id: "org-1", org_name: "Test Bar", role: "manager" },
        { org_id: "org-2", org_name: "Other Org", role: "bartender" },
      ],
      isLoading: false,
    });
    render(<OrgSwitcher />);

    expect(screen.getByText("Test Bar")).toBeInTheDocument();
    expect(screen.queryByText("org-1")).not.toBeInTheDocument();
  });
});
