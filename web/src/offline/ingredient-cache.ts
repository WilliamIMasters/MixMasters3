import { appDB, type IngredientRow } from "./db";

export async function readCachedIngredients(): Promise<IngredientRow[]> {
  return appDB.ingredients.toArray();
}

export async function writeIngredientCache(rows: IngredientRow[]): Promise<void> {
  await appDB.transaction("rw", appDB.ingredients, async () => {
    await appDB.ingredients.clear();
    await appDB.ingredients.bulkPut(rows);
  });
}
