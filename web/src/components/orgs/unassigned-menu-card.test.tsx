import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { UnassignedMenuCard } from "./unassigned-menu-card";

describe("UnassignedMenuCard", () => {
  it("shows the Unsorted label and the cocktail count", () => {
    render(<UnassignedMenuCard orgId="org-1" count={3} />);

    expect(screen.getByText("Unsorted")).toBeVisible();
    expect(screen.getByText("3 cocktails")).toBeVisible();
  });

  it("uses singular wording for a count of exactly one", () => {
    render(<UnassignedMenuCard orgId="org-1" count={1} />);

    expect(screen.getByText("1 cocktail")).toBeVisible();
  });

  it("links to the unassigned sentinel route for the org", () => {
    render(<UnassignedMenuCard orgId="org-1" count={1} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/orgs/org-1/menus/unassigned");
  });
});
