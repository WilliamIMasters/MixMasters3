import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { components } from "@/generated";

import { OrgDetailHeader, OrgDetailHeaderSkeleton } from "./org-detail-header";

type OrgDetail = components["schemas"]["OrgDetailResponse"];

function org(overrides: Partial<OrgDetail> = {}): OrgDetail {
  return {
    id: "org-1",
    name: "Downtown Bar",
    description: "A neighborhood cocktail bar",
    invite_code: "ABC123",
    created_at: "2026-01-15T00:00:00Z",
    owner_id: "u1",
    member_count: 8,
    menu_count: 3,
    unassigned_cocktail_count: 0,
    ...overrides,
  };
}

describe("OrgDetailHeader", () => {
  it("shows the org name as the page heading", () => {
    render(<OrgDetailHeader org={org()} />);

    expect(screen.getByRole("heading", { name: "Downtown Bar" })).toBeVisible();
  });

  it("shows description, member/menu counts, and created date in the metadata row", () => {
    render(<OrgDetailHeader org={org()} />);

    expect(screen.getByText("A neighborhood cocktail bar")).toBeVisible();
    expect(screen.getByText("8 members")).toBeVisible();
    expect(screen.getByText("3 menus")).toBeVisible();
    expect(screen.getByText(/Created/)).toBeVisible();
  });

  it("uses singular units for a count of exactly one", () => {
    render(<OrgDetailHeader org={org({ member_count: 1, menu_count: 1 })} />);

    expect(screen.getByText("1 member")).toBeVisible();
    expect(screen.getByText("1 menu")).toBeVisible();
  });

  it("omits the description line when there is none", () => {
    render(<OrgDetailHeader org={org({ description: null })} />);

    expect(screen.queryByText("A neighborhood cocktail bar")).not.toBeInTheDocument();
  });
});

describe("OrgDetailHeaderSkeleton", () => {
  it("renders skeleton placeholders instead of real content", () => {
    render(<OrgDetailHeaderSkeleton />);

    expect(screen.getByRole("status", { name: "Loading org" })).toBeVisible();
  });
});
