import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { usePageTitle, useShowBackButton } from "./use-page-title";

const { usePathnameMock } = vi.hoisted(() => ({ usePathnameMock: vi.fn() }));

vi.mock("next/navigation", () => ({
  usePathname: usePathnameMock,
}));

describe("usePageTitle", () => {
  it.each([
    ["/", "Home"],
    ["/cocktails", "Library"],
    ["/cocktails/new", "New cocktail"],
    ["/cocktails/11111111-1111-4111-8111-111111111111", "Cocktail details"],
    ["/cocktails/11111111-1111-4111-8111-111111111111/edit", "Edit cocktail"],
    ["/orgs", "My orgs"],
    ["/profile", "My profile"],
    ["/some-unmapped-route", "Cocktail Spec App"],
  ])("maps %s to %s", (pathname, expected) => {
    usePathnameMock.mockReturnValue(pathname);
    const { result } = renderHook(() => usePageTitle());
    expect(result.current).toBe(expected);
  });
});

describe("useShowBackButton", () => {
  it.each([
    ["/cocktails/new", true],
    ["/cocktails/11111111-1111-4111-8111-111111111111", true],
    ["/cocktails/11111111-1111-4111-8111-111111111111/edit", true],
    ["/", false],
    ["/cocktails", false],
    ["/orgs", false],
    ["/profile", false],
  ])("on %s, shows the Back button: %s", (pathname, expected) => {
    usePathnameMock.mockReturnValue(pathname);
    const { result } = renderHook(() => useShowBackButton());
    expect(result.current).toBe(expected);
  });
});
