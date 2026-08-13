import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { components } from "@/generated";

import { OrgCard, OrgCardSkeleton } from "./org-card";

type OrgSummary = components["schemas"]["OrgSummaryResponse"];

function org(overrides: Partial<OrgSummary> = {}): OrgSummary {
  return {
    org_id: "org-1",
    org_name: "Downtown Bar",
    role: "manager",
    member_count: 8,
    menu_count: 3,
    ...overrides,
  };
}

describe("OrgCard", () => {
  it("shows the org name as the primary text and the role badge", () => {
    render(<OrgCard org={org()} />);

    expect(screen.getByText("Downtown Bar")).toBeVisible();
    expect(screen.getByText("Manager")).toBeVisible();
  });

  it("shows member and menu counts, pluralized", () => {
    render(<OrgCard org={org({ member_count: 8, menu_count: 3 })} />);

    expect(screen.getByText("8 members")).toBeVisible();
    expect(screen.getByText("3 menus")).toBeVisible();
  });

  it("uses singular units for a count of exactly one", () => {
    render(<OrgCard org={org({ member_count: 1, menu_count: 1 })} />);

    expect(screen.getByText("1 member")).toBeVisible();
    expect(screen.getByText("1 menu")).toBeVisible();
  });

  it("links the whole card to the org's detail route", () => {
    render(<OrgCard org={org({ org_id: "org-42" })} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/orgs/org-42");
  });

  it("falls back to a neutral badge for an unrecognized role", () => {
    render(<OrgCard org={org({ role: "weird-role" })} />);

    expect(screen.getByText("Weird-role")).toBeVisible();
  });
});

describe("OrgCardSkeleton", () => {
  it("renders skeleton placeholders instead of real content", () => {
    const { container } = render(<OrgCardSkeleton />);

    expect(container.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
    expect(container.querySelector("a")).not.toBeInTheDocument();
  });
});
