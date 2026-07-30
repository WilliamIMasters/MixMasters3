"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

import {
  parseCocktailSearchParams,
  serializeCocktailSearchParams,
  type CocktailSearchFilters,
} from "@/lib/cocktail-search-params";

export function useCocktailSearchParams() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo(() => parseCocktailSearchParams(searchParams), [searchParams]);

  const replace = useCallback(
    (next: CocktailSearchFilters) => {
      const query = serializeCocktailSearchParams(next).toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    },
    [pathname, router],
  );

  const setFilters = useCallback(
    (partial: Partial<Omit<CocktailSearchFilters, "page">>) => {
      replace({ ...filters, ...partial, page: 1 });
    },
    [filters, replace],
  );

  const setPage = useCallback(
    (page: number) => {
      replace({ ...filters, page });
    },
    [filters, replace],
  );

  return { filters, setFilters, setPage };
}
