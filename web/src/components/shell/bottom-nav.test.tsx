import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BottomNav } from "./bottom-nav";

const { usePathnameMock } = vi.hoisted(() => ({ usePathnameMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  usePathname: usePathnameMock,
}));

describe("BottomNav", () => {
  it("renders all four destinations with the right hrefs", () => {
    usePathnameMock.mockReturnValue("/");
    render(<BottomNav />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Library" })).toHaveAttribute("href", "/cocktails");
    expect(screen.getByRole("link", { name: "My Orgs" })).toHaveAttribute("href", "/orgs");
    expect(screen.getByRole("link", { name: "My Profile" })).toHaveAttribute("href", "/profile");
  });

  it("marks the current route as the active page via aria-current", () => {
    usePathnameMock.mockReturnValue("/cocktails");
    render(<BottomNav />);

    expect(screen.getByRole("link", { name: "Library" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
  });

  it("treats a cocktail detail route as within Library", () => {
    usePathnameMock.mockReturnValue("/cocktails/123e4567-e89b-12d3-a456-426614174000");
    render(<BottomNav />);

    expect(screen.getByRole("link", { name: "Library" })).toHaveAttribute("aria-current", "page");
  });
});
