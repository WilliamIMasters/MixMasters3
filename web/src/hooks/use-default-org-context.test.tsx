import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDefaultOrgContext } from "./use-default-org-context";

const { useMyOrgsMock, useAuthStoreMock, setCurrentOrgIdMock } = vi.hoisted(() => ({
  useMyOrgsMock: vi.fn(),
  useAuthStoreMock: vi.fn(),
  setCurrentOrgIdMock: vi.fn(),
}));

vi.mock("@/hooks/use-my-orgs", () => ({
  useMyOrgs: useMyOrgsMock,
}));

vi.mock("@/lib/auth-store", () => ({
  useAuthStore: useAuthStoreMock,
}));

function mockAuthState(currentOrgId: string | null) {
  useAuthStoreMock.mockImplementation((selector: (s: { currentOrgId: string | null; setCurrentOrgId: typeof setCurrentOrgIdMock }) => unknown) =>
    selector({ currentOrgId, setCurrentOrgId: setCurrentOrgIdMock }),
  );
}

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useDefaultOrgContext", () => {
  beforeEach(() => {
    setCurrentOrgIdMock.mockReset();
  });

  it("selects the first org when no org is currently active", () => {
    mockAuthState(null);
    useMyOrgsMock.mockReturnValue({
      data: [
        { org_id: "org-1", org_name: "First Bar", role: "manager" },
        { org_id: "org-2", org_name: "Second Bar", role: "bartender" },
      ],
    });

    renderHook(() => useDefaultOrgContext(), { wrapper });

    expect(setCurrentOrgIdMock).toHaveBeenCalledWith("org-1");
  });

  it("does nothing when an org is already active", () => {
    mockAuthState("org-2");
    useMyOrgsMock.mockReturnValue({
      data: [{ org_id: "org-1", org_name: "First Bar", role: "manager" }],
    });

    renderHook(() => useDefaultOrgContext(), { wrapper });

    expect(setCurrentOrgIdMock).not.toHaveBeenCalled();
  });

  it("does nothing when the user has no orgs", () => {
    mockAuthState(null);
    useMyOrgsMock.mockReturnValue({ data: [] });

    renderHook(() => useDefaultOrgContext(), { wrapper });

    expect(setCurrentOrgIdMock).not.toHaveBeenCalled();
  });

  it("does nothing while orgs haven't loaded yet", () => {
    mockAuthState(null);
    useMyOrgsMock.mockReturnValue({ data: undefined });

    renderHook(() => useDefaultOrgContext(), { wrapper });

    expect(setCurrentOrgIdMock).not.toHaveBeenCalled();
  });
});
