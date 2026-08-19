import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MenuList } from "./menu-list";

const { useOrgCollections, menuItemMock, createMenuButtonMock, unassignedMenuCardMock } = vi.hoisted(() => ({
  useOrgCollections: vi.fn(),
  menuItemMock: vi.fn((props: { menu: { id: string } }): ReactElement => <div>{props.menu.id}</div>),
  createMenuButtonMock: vi.fn(
    (props: { triggerLabel?: string }): ReactElement => (
      <button type="button">{props.triggerLabel ?? "Create menu"}</button>
    ),
  ),
  unassignedMenuCardMock: vi.fn((props: { count: number }): ReactElement => <div>Unsorted card ({props.count})</div>),
}));

vi.mock("@/hooks/use-org-collections", () => ({ useOrgCollections }));
vi.mock("@/components/orgs/menu-list-item", () => ({
  MenuListItem: (props: { menu: { id: string } }) => menuItemMock(props),
}));
vi.mock("@/components/orgs/create-menu-button", () => ({
  CreateMenuButton: (props: { triggerLabel?: string }) => createMenuButtonMock(props),
}));
vi.mock("@/components/orgs/unassigned-menu-card", () => ({
  UnassignedMenuCard: (props: { count: number }) => unassignedMenuCardMock(props),
}));

const MENUS = Array.from({ length: 3 }, (_, i) => ({
  id: `m${i}`,
  org_id: "org-1",
  name: `Menu ${i}`,
  description: null,
  cocktail_count: 0,
  created_at: "2026-01-01T00:00:00Z",
}));

describe("MenuList", () => {
  beforeEach(() => {
    menuItemMock.mockClear();
    createMenuButtonMock.mockClear();
    unassignedMenuCardMock.mockClear();
  });

  it("shows a loading state", () => {
    useOrgCollections.mockReturnValue({
      menus: [],
      isLoading: true,
      isError: false,
      isServingFromCache: false,
      isReady: false,
    });
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(screen.getByRole("status", { name: "Loading menus" })).toBeVisible();
  });

  it("shows an error state", () => {
    useOrgCollections.mockReturnValue({
      menus: [],
      isLoading: false,
      isError: true,
      isServingFromCache: false,
      isReady: false,
    });
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(screen.getByText("Couldn't load menus.")).toBeVisible();
  });

  it("shows an empty state with an inline Create Menu prompt when there are no menus and nothing unassigned", () => {
    useOrgCollections.mockReturnValue({
      menus: [],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(screen.getByText("No menus yet.")).toBeVisible();
    expect(createMenuButtonMock).toHaveBeenCalledWith(
      expect.objectContaining({ triggerLabel: "Create your first menu" }),
    );
    expect(unassignedMenuCardMock).not.toHaveBeenCalled();
  });

  it("renders one item per menu", () => {
    useOrgCollections.mockReturnValue({
      menus: MENUS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(menuItemMock).toHaveBeenCalledTimes(3);
  });

  it("renders the Unsorted card above the grid when there's at least one unassigned cocktail", () => {
    useOrgCollections.mockReturnValue({
      menus: MENUS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MenuList orgId="org-1" unassignedCount={2} />);

    expect(unassignedMenuCardMock).toHaveBeenCalledWith(expect.objectContaining({ orgId: "org-1", count: 2 }));
    expect(screen.getByText("Unsorted card (2)")).toBeVisible();
  });

  it("renders the Unsorted card even when there are no real menus, instead of the empty state", () => {
    useOrgCollections.mockReturnValue({
      menus: [],
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MenuList orgId="org-1" unassignedCount={1} />);

    expect(screen.getByText("Unsorted card (1)")).toBeVisible();
    expect(screen.queryByText("No menus yet.")).not.toBeInTheDocument();
  });

  it("does not render the Unsorted card when unassignedCount is 0", () => {
    useOrgCollections.mockReturnValue({
      menus: MENUS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(unassignedMenuCardMock).not.toHaveBeenCalled();
  });

  it("does not render the Unsorted card on page 2, even with unassignedCount > 0", async () => {
    const fullPage = Array.from({ length: 20 }, (_, i) => ({
      id: `m${i}`,
      org_id: "org-1",
      name: `Menu ${i}`,
      description: null,
      cocktail_count: 0,
      created_at: "2026-01-01T00:00:00Z",
    }));
    useOrgCollections.mockReturnValue({
      menus: fullPage,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    const user = userEvent.setup();
    render(<MenuList orgId="org-1" unassignedCount={3} />);
    unassignedMenuCardMock.mockClear();

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(screen.getByText("Page 2")).toBeVisible();
    expect(unassignedMenuCardMock).not.toHaveBeenCalled();
  });

  it("disables Prev on the first page and Next when fewer than a full page returns", async () => {
    useOrgCollections.mockReturnValue({
      menus: MENUS,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    const user = userEvent.setup();
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(screen.getByRole("button", { name: "Prev" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Next" }));
    // Disabled button clicks are no-ops; still page 1.
    expect(screen.getByText("Page 1")).toBeVisible();
  });

  it("enables Next when a full page of menus comes back, and paginates forward", async () => {
    const fullPage = Array.from({ length: 20 }, (_, i) => ({
      id: `m${i}`,
      org_id: "org-1",
      name: `Menu ${i}`,
      description: null,
      cocktail_count: 0,
      created_at: "2026-01-01T00:00:00Z",
    }));
    useOrgCollections.mockReturnValue({
      menus: fullPage,
      isLoading: false,
      isError: false,
      isServingFromCache: false,
      isReady: true,
    });
    const user = userEvent.setup();
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    const nextButton = screen.getByRole("button", { name: "Next" });
    expect(nextButton).toBeEnabled();

    await user.click(nextButton);
    expect(screen.getByText("Page 2")).toBeVisible();
    expect(useOrgCollections).toHaveBeenCalledWith("org-1", 2);
  });

  it("shows cached menus immediately when offline instead of a skeleton or error, with Next disabled", () => {
    useOrgCollections.mockReturnValue({
      menus: MENUS,
      isLoading: false,
      isError: true,
      isServingFromCache: true,
      isReady: true,
    });
    render(<MenuList orgId="org-1" unassignedCount={0} />);

    expect(screen.queryByRole("status", { name: "Loading menus" })).not.toBeInTheDocument();
    expect(screen.queryByText("Couldn't load menus.")).not.toBeInTheDocument();
    expect(menuItemMock).toHaveBeenCalledTimes(3);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByText(/you're offline/i)).toBeVisible();
  });
});
