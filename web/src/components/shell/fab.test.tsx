import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Fab } from "./fab";

const { usePathnameMock } = vi.hoisted(() => ({ usePathnameMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  usePathname: usePathnameMock,
}));

describe("Fab", () => {
  it("links to the create-cocktail screen", () => {
    usePathnameMock.mockReturnValue("/");
    render(<Fab />);

    expect(screen.getByRole("link", { name: "New cocktail" })).toHaveAttribute("href", "/cocktails/new");
  });

  it("is absent on the create screen itself", () => {
    usePathnameMock.mockReturnValue("/cocktails/new");
    render(<Fab />);

    expect(screen.queryByRole("link", { name: "New cocktail" })).not.toBeInTheDocument();
  });
});
