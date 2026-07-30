import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useCanEditCocktail } from "./use-can-edit-cocktail";

const { useMyOrgsMock } = vi.hoisted(() => ({ useMyOrgsMock: vi.fn() }));

vi.mock("@/hooks/use-my-orgs", () => ({
  useMyOrgs: useMyOrgsMock,
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: (selector: (s: { user: { id: string } | null }) => unknown) =>
    selector({ user: { id: "user-1" } }),
}));

describe("useCanEditCocktail", () => {
  it("is false when there's no cocktail yet", () => {
    useMyOrgsMock.mockReturnValue({ data: [] });
    const { result } = renderHook(() => useCanEditCocktail(undefined));
    expect(result.current).toBe(false);
  });

  it("is true for a personal cocktail owned by the current user", () => {
    useMyOrgsMock.mockReturnValue({ data: [] });
    const { result } = renderHook(() => useCanEditCocktail({ owner_id: "user-1", org_id: null }));
    expect(result.current).toBe(true);
  });

  it("is false for a personal cocktail owned by someone else", () => {
    useMyOrgsMock.mockReturnValue({ data: [] });
    const { result } = renderHook(() => useCanEditCocktail({ owner_id: "someone-else", org_id: null }));
    expect(result.current).toBe(false);
  });

  it.each(["supervisor", "manager"])("is true for an org cocktail when the caller's role in THAT org is %s", (role) => {
    useMyOrgsMock.mockReturnValue({ data: [{ org_id: "org-1", org_name: "Bar", role }] });
    const { result } = renderHook(() => useCanEditCocktail({ owner_id: null, org_id: "org-1" }));
    expect(result.current).toBe(true);
  });

  it("is false for an org cocktail when the caller is only a bartender there", () => {
    useMyOrgsMock.mockReturnValue({ data: [{ org_id: "org-1", org_name: "Bar", role: "bartender" }] });
    const { result } = renderHook(() => useCanEditCocktail({ owner_id: null, org_id: "org-1" }));
    expect(result.current).toBe(false);
  });

  it("is false for an org cocktail when the caller has a supervisor role in a DIFFERENT org, not this one", () => {
    useMyOrgsMock.mockReturnValue({ data: [{ org_id: "org-2", org_name: "Other Bar", role: "manager" }] });
    const { result } = renderHook(() => useCanEditCocktail({ owner_id: null, org_id: "org-1" }));
    expect(result.current).toBe(false);
  });

  it("is false for any org_id absent from the caller's org list (covers the system/classics org, which is never joinable so can never appear there)", () => {
    useMyOrgsMock.mockReturnValue({ data: [] });
    const { result } = renderHook(() => useCanEditCocktail({ owner_id: null, org_id: "mix-masters-classics-id" }));
    expect(result.current).toBe(false);
  });
});
