import Dexie, { type Table } from "dexie";

export interface IngredientRow {
  id: string;
  name: string;
  parent_id: string | null;
  category: string;
  description: string | null;
}

export class AppDB extends Dexie {
  ingredients!: Table<IngredientRow, string>;

  constructor() {
    super("cocktail-spec-app");
    // v1 scope: ingredient catalog cache only (milestone 8). Recently-viewed
    // cocktails and the rest of the read-through cache pattern land in a
    // later schema version (milestone 10).
    this.version(1).stores({
      ingredients: "id, parent_id, name",
    });
  }
}

export const appDB = new AppDB();
