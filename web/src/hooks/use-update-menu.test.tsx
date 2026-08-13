import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useUpdateMenu } from "./use-update-menu";

const { patchMock } = vi.hoisted(() => ({ patchMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { PATCH: patchMock },
}));

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

const UPDATED_MENU = {
  id: "menu-1",
  org_id: "org-1",
  name: "Renamed",
  description: null,
  created_at: "2026-01-01T00:00:00Z",
};

describe("useUpdateMenu", () => {
  beforeEach(() => {
    patchMock.mockReset();
  });

  it("PATCHes /collections/{id} with the new body", async () => {
    patchMock.mockResolvedValue({ data: UPDATED_MENU, error: undefined });
    const queryClient = makeClient();

    const { result } = renderHook(() => useUpdateMenu("org-1", "menu-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Renamed", description: null });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(patchMock).toHaveBeenCalledWith("/collections/{id}", {
      params: { path: { id: "menu-1" } },
      body: { name: "Renamed", description: null },
    });
  });

  it("surfaces an error message on failure", async () => {
    patchMock.mockResolvedValue({ data: undefined, error: { error: "name required" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useUpdateMenu("org-1", "menu-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "" });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("name required");
  });

  it("invalidates the menu's own detail cache and the org's collections list on success", async () => {
    patchMock.mockResolvedValue({ data: UPDATED_MENU, error: undefined });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

    const { result } = renderHook(() => useUpdateMenu("org-1", "menu-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate({ name: "Renamed", description: null });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["collections", "detail", "menu-1"] });
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1", "collections"] });
  });
});
