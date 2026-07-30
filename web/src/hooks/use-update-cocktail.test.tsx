import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useUpdateCocktail } from "./use-update-cocktail";

const { patchMock } = vi.hoisted(() => ({ patchMock: vi.fn() }));

vi.mock("@/lib/api-client", () => ({
  apiClient: { PATCH: patchMock },
}));

const BODY = {
  name: "Old Fashioned (updated)",
  tags: [],
  collection_id: null,
  ingredients: [{ ingredient_id: "1", qty: "60", unit: "ml", order_index: 0 }],
};

function wrapper({ children }: { children: ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("useUpdateCocktail", () => {
  beforeEach(() => {
    patchMock.mockReset();
  });

  it("PATCHes /cocktails/{id} with the id as a path param and returns the updated cocktail", async () => {
    const updated = { id: "cocktail-1", ...BODY };
    patchMock.mockResolvedValue({ data: updated, error: undefined });

    const { result } = renderHook(() => useUpdateCocktail(), { wrapper });
    result.current.mutate({ id: "cocktail-1", body: BODY as never });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(patchMock).toHaveBeenCalledWith("/cocktails/{id}", {
      params: { path: { id: "cocktail-1" } },
      body: BODY,
    });
    expect(result.current.data).toEqual(updated);
  });

  it("surfaces an error when the request fails", async () => {
    patchMock.mockResolvedValue({ data: undefined, error: { error: "not allowed" } });

    const { result } = renderHook(() => useUpdateCocktail(), { wrapper });
    result.current.mutate({ id: "cocktail-1", body: BODY as never });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("not allowed");
  });

  it("invalidates the cocktails list and seeds the detail cache on success", async () => {
    const updated = { id: "cocktail-1", ...BODY };
    patchMock.mockResolvedValue({ data: updated, error: undefined });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");
    const setDataSpy = vi.spyOn(queryClient, "setQueryData");

    const { result } = renderHook(() => useUpdateCocktail(), {
      wrapper: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
    });
    result.current.mutate({ id: "cocktail-1", body: BODY as never });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["cocktails"] });
    expect(setDataSpy).toHaveBeenCalledWith(["cocktails", "detail", "cocktail-1"], updated);
  });
});
