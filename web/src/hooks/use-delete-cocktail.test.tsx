import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useDeleteCocktail } from "./use-delete-cocktail";

const { deleteMock } = vi.hoisted(() => ({ deleteMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { DELETE: deleteMock },
}));

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useDeleteCocktail", () => {
  beforeEach(() => {
    deleteMock.mockReset();
  });

  it("DELETEs /cocktails/{id} with the id as a path param", async () => {
    deleteMock.mockResolvedValue({ data: undefined, error: undefined });

    const { result } = renderHook(() => useDeleteCocktail(), { wrapper });
    result.current.mutate("cocktail-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(deleteMock).toHaveBeenCalledWith("/cocktails/{id}", {
      params: { path: { id: "cocktail-1" } },
    });
  });

  it("surfaces an error when the request fails", async () => {
    deleteMock.mockResolvedValue({ data: undefined, error: { error: "not allowed" } });

    const { result } = renderHook(() => useDeleteCocktail(), { wrapper });
    result.current.mutate("cocktail-1");

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("not allowed");
  });

  it("invalidates the cocktails list and drops the detail cache on success", async () => {
    deleteMock.mockResolvedValue({ data: undefined, error: undefined });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const removeSpy = vi.spyOn(queryClient, "removeQueries");

    const { result } = renderHook(() => useDeleteCocktail(), {
      wrapper: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
    });
    result.current.mutate("cocktail-1");

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["cocktails"] });
    expect(removeSpy).toHaveBeenCalledWith({ queryKey: ["cocktails", "detail", "cocktail-1"] });
  });
});
