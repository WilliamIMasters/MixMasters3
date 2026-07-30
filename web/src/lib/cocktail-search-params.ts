export type CocktailSearchScope = "mine" | "org" | "all";

export interface CocktailSearchFilters {
  scope: CocktailSearchScope;
  name?: string;
  glassware?: string;
  method?: string;
  tag?: string;
  ingredient?: string;
  must: string[];
  can: string[];
  page: number;
}

function parseScope(value: string | null): CocktailSearchScope {
  return value === "org" || value === "all" ? value : "mine";
}

function parseList(value: string | null): string[] {
  return value ? value.split(",").filter(Boolean) : [];
}

function parsePage(value: string | null): number {
  const page = value ? Number(value) : 1;
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function parseCocktailSearchParams(params: URLSearchParams): CocktailSearchFilters {
  return {
    scope: parseScope(params.get("scope")),
    name: params.get("name") ?? undefined,
    glassware: params.get("glassware") ?? undefined,
    method: params.get("method") ?? undefined,
    tag: params.get("tag") ?? undefined,
    ingredient: params.get("ingredient") ?? undefined,
    must: parseList(params.get("must")),
    can: parseList(params.get("can")),
    page: parsePage(params.get("page")),
  };
}

export function serializeCocktailSearchParams(filters: CocktailSearchFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.scope !== "mine") params.set("scope", filters.scope);
  if (filters.name) params.set("name", filters.name);
  if (filters.glassware) params.set("glassware", filters.glassware);
  if (filters.method) params.set("method", filters.method);
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.ingredient) params.set("ingredient", filters.ingredient);
  if (filters.must.length > 0) params.set("must", filters.must.join(","));
  if (filters.can.length > 0) params.set("can", filters.can.join(","));
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}
