import type { IngredientRow } from "@/offline/db";

export interface IngredientIndex {
  byId: Map<string, IngredientRow>;
  childrenByParent: Map<string, IngredientRow[]>;
}

export function buildIngredientIndex(rows: IngredientRow[]): IngredientIndex {
  const byId = new Map<string, IngredientRow>();
  const childrenByParent = new Map<string, IngredientRow[]>();

  for (const row of rows) {
    byId.set(row.id, row);
  }
  for (const row of rows) {
    if (row.parent_id == null) continue;
    const siblings = childrenByParent.get(row.parent_id) ?? [];
    siblings.push(row);
    childrenByParent.set(row.parent_id, siblings);
  }

  return { byId, childrenByParent };
}

function collectDescendants(index: IngredientIndex, rootId: string): IngredientRow[] {
  const result: IngredientRow[] = [];
  const queue = [...(index.childrenByParent.get(rootId) ?? [])];

  while (queue.length > 0) {
    const next = queue.shift();
    if (!next) continue;
    result.push(next);
    const children = index.childrenByParent.get(next.id);
    if (children) queue.push(...children);
  }

  return result;
}

/**
 * Matches on name (prefix ranked above substring), then also surfaces
 * descendants of any matched ancestor -- e.g. "Whiskey" also returns
 * "Bourbon"/"Jack Daniel's" -- by walking the already-cached flat list's
 * parent_id pointers. This is UI-convenience filtering over data already
 * fetched for the client, not a re-implementation of the server's
 * authoritative recursive-CTE hierarchy resolution (used for search/
 * authorization via db::ingredients::resolve_descendants).
 */
export function searchIngredients(index: IngredientIndex, query: string, limit = 8): IngredientRow[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  const matches = new Map<string, { row: IngredientRow; rank: number }>();
  const addMatch = (row: IngredientRow, rank: number) => {
    const existing = matches.get(row.id);
    if (!existing || rank < existing.rank) {
      matches.set(row.id, { row, rank });
    }
  };

  for (const row of index.byId.values()) {
    const name = row.name.toLowerCase();
    if (name.startsWith(trimmed)) {
      addMatch(row, 0);
    } else if (name.includes(trimmed)) {
      addMatch(row, 1);
    }
  }

  for (const { row, rank } of [...matches.values()]) {
    for (const descendant of collectDescendants(index, row.id)) {
      addMatch(descendant, rank + 2);
    }
  }

  return [...matches.values()]
    .sort((a, b) => a.rank - b.rank || a.row.name.localeCompare(b.row.name))
    .slice(0, limit)
    .map((m) => m.row);
}
