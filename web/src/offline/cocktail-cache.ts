import { appDB, type CachedCocktail } from "./db";

export async function readCachedCocktailSearch(cacheKey: string): Promise<CachedCocktail[] | null> {
  const scope = await appDB.cocktailSearchCache.get(cacheKey);
  if (!scope) {
    return null;
  }
  const rows = await appDB.cocktails.bulkGet(scope.ids);
  return rows.filter((row): row is CachedCocktail => row !== undefined);
}

export async function writeCocktailSearchCache(cacheKey: string, items: CachedCocktail[]): Promise<void> {
  await appDB.transaction("rw", appDB.cocktails, appDB.cocktailSearchCache, async () => {
    // Merge into the shared pool -- unlike ingredients, cocktails are
    // cached per scope, so clearing the whole table on every write would
    // evict whatever a *different* scope's cache currently points to.
    await appDB.cocktails.bulkPut(items);
    await appDB.cocktailSearchCache.put({
      cacheKey,
      ids: items.map((item) => item.id),
      cachedAt: Date.now(),
    });
  });
}
