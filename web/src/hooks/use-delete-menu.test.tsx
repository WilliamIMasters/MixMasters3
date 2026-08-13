import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteMenu } from "./use-delete-menu";

const { deleteMock } = vi.hoisted(() => ({ deleteMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { DELETE: deleteMock },
}));

function makeClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

function wrapperFor(queryClient: QueryClient) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe("useDeleteMenu", () => {
  beforeEach(() => {
    deleteMock.mockReset();
  });

  it("DELETEs /collections/{id} with the collection id as a path param", async () => {
    deleteMock.mockResolvedValue({ data: undefined, error: undefined });
    const queryClient = makeClient();

    const { result } = renderHook(() => useDeleteMenu("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("menu-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteMock).toHaveBeenCalledWith("/collections/{id}", {
      params: { path: { id: "menu-1" } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    deleteMock.mockResolvedValue({ data: undefined, error: { error: "not allowed" } });
    const queryClient = makeClient();

    const { result } = renderHook(() => useDeleteMenu("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("menu-1");

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("not allowed");
  });

  it("invalidates the org's collections list and drops the menu's detail cache on success", async () => {
    deleteMock.mockResolvedValue({ data: undefined, error: undefined });
    const queryClient = makeClient();
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const removeSpy = vi.spyOn(queryClient, "removeQueries");

    const { result } = renderHook(() => useDeleteMenu("org-1"), { wrapper: wrapperFor(queryClient) });
    result.current.mutate("menu-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["orgs", "detail", "org-1", "collections"] });
    expect(removeSpy).toHaveBeenCalledWith({ queryKey: ["collections", "detail", "menu-1"] });
  });
});
