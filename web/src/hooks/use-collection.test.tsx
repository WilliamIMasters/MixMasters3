import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCollection } from "./use-collection";

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { GET: getMock },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

const MENU = {
  id: "menu-1",
  org_id: "org-1",
  name: "Classics",
  description: "Timeless drinks",
  created_at: "2026-01-01T00:00:00Z",
};

describe("useCollection", () => {
  beforeEach(() => {
    getMock.mockReset();
  });

  it("returns the collection from GET /collections/{id}", async () => {
    getMock.mockResolvedValue({ data: MENU, error: undefined });

    const { result } = renderHook(() => useCollection("menu-1"), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.name).toBe("Classics");
    expect(getMock).toHaveBeenCalledWith("/collections/{id}", {
      params: { path: { id: "menu-1" } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    getMock.mockResolvedValue({ data: undefined, error: { error: "not found" } });

    const { result } = renderHook(() => useCollection("menu-1"), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("does not fetch when collectionId is empty", () => {
    const { result } = renderHook(() => useCollection(""), { wrapper });

    expect(result.current.fetchStatus).toBe("idle");
    expect(getMock).not.toHaveBeenCalled();
  });
});
