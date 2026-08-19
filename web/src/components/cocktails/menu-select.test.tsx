import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { MenuSelect } from "./menu-select";

const { useOrgCollections } = vi.hoisted(() => ({ useOrgCollections: vi.fn() }));

vi.mock("@/hooks/use-org-collections", () => ({ useOrgCollections }));

const MENUS = [
  { id: "menu-1", org_id: "org-1", name: "Classics", description: null, cocktail_count: 2, created_at: "2026-01-01T00:00:00Z" },
  { id: "menu-2", org_id: "org-1", name: "Summer", description: null, cocktail_count: 0, created_at: "2026-01-01T00:00:00Z" },
];

describe("MenuSelect", () => {
  it("shows 'Unsorted' as the selected value when value is undefined", () => {
    useOrgCollections.mockReturnValue({ menus: MENUS });
    render(<MenuSelect orgId="org-1" value={undefined} onChange={() => {}} aria-label="Menu" />);

    expect(screen.getByLabelText("Menu")).toHaveTextContent("Unsorted");
  });

  it("shows the matching menu's name as the selected value", () => {
    useOrgCollections.mockReturnValue({ menus: MENUS });
    render(<MenuSelect orgId="org-1" value="menu-2" onChange={() => {}} aria-label="Menu" />);

    expect(screen.getByLabelText("Menu")).toHaveTextContent("Summer");
  });

  it("lists every org menu plus a leading Unsorted option", async () => {
    useOrgCollections.mockReturnValue({ menus: MENUS });
    const user = userEvent.setup();
    render(<MenuSelect orgId="org-1" value={undefined} onChange={() => {}} aria-label="Menu" />);

    await user.click(screen.getByLabelText("Menu"));

    const options = screen.getAllByRole("option").map((o) => o.textContent);
    expect(options).toEqual(["Unsorted", "Classics", "Summer"]);
  });

  it("calls onChange with the menu id when a real menu is picked", async () => {
    useOrgCollections.mockReturnValue({ menus: MENUS });
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<MenuSelect orgId="org-1" value={undefined} onChange={onChange} aria-label="Menu" />);

    await user.click(screen.getByLabelText("Menu"));
    await user.click(screen.getByRole("option", { name: "Classics" }));

    expect(onChange).toHaveBeenCalledWith("menu-1");
  });

  it("calls onChange with undefined when Unsorted is picked", async () => {
    useOrgCollections.mockReturnValue({ menus: MENUS });
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<MenuSelect orgId="org-1" value="menu-1" onChange={onChange} aria-label="Menu" />);

    await user.click(screen.getByLabelText("Menu"));
    await user.click(screen.getByRole("option", { name: "Unsorted" }));

    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it("respects the disabled prop", () => {
    useOrgCollections.mockReturnValue({ menus: MENUS });
    render(<MenuSelect orgId="org-1" value={undefined} onChange={() => {}} aria-label="Menu" disabled />);

    expect(screen.getByLabelText("Menu")).toBeDisabled();
  });
});
