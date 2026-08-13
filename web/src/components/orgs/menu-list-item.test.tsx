import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { components } from "@/generated";

import { MenuListItem } from "./menu-list-item";

type MenuListItemResponse = components["schemas"]["MenuListItemResponse"];

function menu(overrides: Partial<MenuListItemResponse> = {}): MenuListItemResponse {
  return {
    id: "menu-1",
    org_id: "org-1",
    name: "Classics",
    description: null,
    cocktail_count: 5,
    created_at: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

describe("MenuListItem", () => {
  it("shows the menu name", () => {
    render(<MenuListItem orgId="org-1" menu={menu()} />);

    expect(screen.getByText("Classics")).toBeVisible();
  });

  it("shows the description when present", () => {
    render(<MenuListItem orgId="org-1" menu={menu({ description: "House favorites" })} />);

    expect(screen.getByText("House favorites")).toBeVisible();
  });

  it("omits description text entirely when absent", () => {
    render(<MenuListItem orgId="org-1" menu={menu({ description: null })} />);

    expect(screen.queryByText("House favorites")).not.toBeInTheDocument();
  });

  it("shows the cocktail count, pluralized", () => {
    render(<MenuListItem orgId="org-1" menu={menu({ cocktail_count: 5 })} />);

    expect(screen.getByText("5 cocktails")).toBeVisible();
  });

  it("uses the singular unit for a count of exactly one", () => {
    render(<MenuListItem orgId="org-1" menu={menu({ cocktail_count: 1 })} />);

    expect(screen.getByText("1 cocktail")).toBeVisible();
  });

  it("shows a zero count as plural", () => {
    render(<MenuListItem orgId="org-1" menu={menu({ cocktail_count: 0 })} />);

    expect(screen.getByText("0 cocktails")).toBeVisible();
  });

  it("links the whole card to the menu's detail route", () => {
    render(<MenuListItem orgId="org-42" menu={menu({ id: "menu-7" })} />);

    expect(screen.getByRole("link")).toHaveAttribute("href", "/orgs/org-42/menus/menu-7");
  });
});
