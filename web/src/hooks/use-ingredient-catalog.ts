"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { apiClient } from "@/lib/api-client";
import { useAuthStore } from "@/lib/auth-store";
import { readCachedIngredients, writeIngredientCache, type IngredientRow } from "@/offline";

/**
 * Dexie-first, reconciled-in-the-background ingredient catalog: an
 * immediate Dexie read makes the first render "instant" if a previous
 * session already cached the catalog, while a background GET /ingredients
 * fetch keeps it fresh and re-populates Dexie for next time.
 */
export function useIngredientCatalog() {
  const isAuthenticated = useAuthStore((s) => Boolean(s.accessToken));
  const [cachedIngredients, setCachedIngredients] = useState<IngredientRow[]>([]);
  const [hasCheckedCache, setHasCheckedCache] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readCachedIngredients().then((rows) => {
      if (cancelled) return;
      if (rows.length > 0) {
        setCachedIngredients(rows);
      }
      setHasCheckedCache(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const { data: fetched, isSuccess } = useQuery({
    queryKey: ["ingredients", "all"],
    queryFn: async (): Promise<IngredientRow[]> => {
      const { data, error } = await apiClient.GET("/ingredients");
      if (error || !data) {
        throw new Error("Failed to load ingredients");
      }
      return data.map((row) => ({
        id: row.id,
        name: row.name,
        parent_id: row.parent_id ?? null,
        category: row.category,
        description: row.description ?? null,
      }));
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60_000,
  });

  // Writing the fresh catalog back to Dexie is a side effect on an external
  // system, unlike the merged `ingredients` value below -- that's just
  // derived from existing state, computed during render rather than synced
  // via a second effect (avoids react-hooks/set-state-in-effect).
  useEffect(() => {
    if (!isSuccess || !fetched) return;
    void writeIngredientCache(fetched);
  }, [isSuccess, fetched]);

  return {
    ingredients: fetched ?? cachedIngredients,
    isReconciling: !isSuccess,
    isReady: hasCheckedCache || isSuccess,
  };
}
