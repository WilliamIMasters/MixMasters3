"use client";

import { useMemo } from "react";

import { useIngredientCatalog } from "@/hooks/use-ingredient-catalog";
import { buildIngredientIndex, searchIngredients } from "@/lib/ingredient-search";

export function useIngredientSearch(query: string) {
  const { ingredients, isReady } = useIngredientCatalog();
  const index = useMemo(() => buildIngredientIndex(ingredients), [ingredients]);
  const results = useMemo(() => searchIngredients(index, query), [index, query]);

  return { results, isReady, hasCatalogData: ingredients.length > 0 };
}
