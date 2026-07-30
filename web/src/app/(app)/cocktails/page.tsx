"use client";

import { ChevronDownIcon, ChevronUpIcon, Globe, User, Users } from "lucide-react";
import { Suspense, useState } from "react";

import { ChipSelect } from "@/components/cocktails/chip-select";
import { CocktailSearchResults } from "@/components/cocktails/cocktail-search-results";
import { IngredientCombobox } from "@/components/cocktails/ingredient-combobox";
import { IngredientMultiPicker } from "@/components/cocktails/ingredient-multi-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SegmentedControl, type SegmentedControlOption } from "@/components/ui/segmented-control";
import { useCocktailSearch } from "@/hooks/use-cocktail-search";
import { useCocktailSearchParams } from "@/hooks/use-cocktail-search-params";
import { useIngredientCatalog } from "@/hooks/use-ingredient-catalog";
import { useAuthStore } from "@/lib/auth-store";
import type { CocktailSearchScope } from "@/lib/cocktail-search-params";
import { GLASSWARE_OPTIONS, METHOD_OPTIONS } from "@/lib/cocktail-options";

const SCOPE_OPTIONS: { value: CocktailSearchScope; label: string; icon: SegmentedControlOption<CocktailSearchScope>["icon"] }[] = [
  { value: "mine", label: "Mine", icon: User },
  { value: "org", label: "Org", icon: Users },
  { value: "all", label: "All", icon: Globe },
];

function CocktailSearchPageContent() {
  const { filters, setFilters, setPage } = useCocktailSearchParams();
  const currentOrgId = useAuthStore((s) => s.currentOrgId);
  const { ingredients } = useIngredientCatalog();
  const { items, isLoading, isError, isServingFromCache, isReady } = useCocktailSearch(filters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const ingredientName = (id: string) => ingredients.find((i) => i.id === id)?.name ?? id;

  const scopeOptions: SegmentedControlOption<CocktailSearchScope>[] = SCOPE_OPTIONS.map((option) => ({
    ...option,
    disabled: option.value === "org" && !currentOrgId,
    disabledReason: option.value === "org" && !currentOrgId ? "Select an org first" : undefined,
  }));

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <h1 className="text-2xl font-semibold">Browse cocktails</h1>

      {/* Docks directly below the app shell's own sticky header (whose real
          height varies) via the CSS var it publishes -- see
          use-publish-element-height.ts. Everything a user needs to search
          without opening Filters lives here, so it's what stays visible. */}
      <div
        className="sticky z-(--z-sticky) flex flex-col gap-3 border-b border-border bg-background py-3"
        style={{ top: "var(--app-header-height, 0px)" }}
      >
        <Input
          id="search-name"
          aria-label="Search cocktails"
          placeholder="Search cocktails..."
          className="h-11 text-base"
          defaultValue={filters.name ?? ""}
          disabled={isServingFromCache}
          onChange={(e) => setFilters({ name: e.target.value || undefined })}
        />

        <SegmentedControl
          aria-label="Scope"
          options={scopeOptions}
          value={filters.scope}
          onChange={(value) => setFilters({ scope: value })}
        />

        {isServingFromCache && (
          <p className="text-sm text-muted-foreground">
            You&apos;re offline — showing the last cached results for this scope. Filters are unavailable until
            you&apos;re back online.
          </p>
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          aria-expanded={filtersOpen}
          onClick={() => setFiltersOpen((open) => !open)}
        >
          Filters
          {filtersOpen ? (
            <ChevronUpIcon data-icon="inline-end" aria-hidden="true" />
          ) : (
            <ChevronDownIcon data-icon="inline-end" aria-hidden="true" />
          )}
        </Button>
      </div>

      {filtersOpen && (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="search-tag">Tag</Label>
            <Input
              id="search-tag"
              defaultValue={filters.tag ?? ""}
              disabled={isServingFromCache}
              onChange={(e) => setFilters({ tag: e.target.value || undefined })}
            />
          </div>

          <ChipSelect
            label="Method"
            options={METHOD_OPTIONS.map((m) => ({ value: m, label: m, disabled: isServingFromCache }))}
            value={filters.method as (typeof METHOD_OPTIONS)[number] | undefined}
            onChange={(value) => setFilters({ method: value })}
          />
          <ChipSelect
            label="Glassware"
            options={GLASSWARE_OPTIONS.map((g) => ({ value: g, label: g, disabled: isServingFromCache }))}
            value={filters.glassware as (typeof GLASSWARE_OPTIONS)[number] | undefined}
            onChange={(value) => setFilters({ glassware: value })}
          />

          <div className="flex flex-col gap-1.5">
            <Label>Ingredient</Label>
            {filters.ingredient && (
              <p className="text-sm text-muted-foreground">Selected: {ingredientName(filters.ingredient)}</p>
            )}
            <IngredientCombobox
              aria-label="Search ingredient"
              disabled={isServingFromCache}
              onItemSelect={({ ingredientId }) => setFilters({ ingredient: ingredientId })}
            />
          </div>

          <IngredientMultiPicker
            label="Must include"
            selected={filters.must.map((id) => ({ ingredientId: id, ingredientName: ingredientName(id) }))}
            onAdd={(ingredient) => setFilters({ must: [...filters.must, ingredient.ingredientId] })}
            onRemove={(id) => setFilters({ must: filters.must.filter((m) => m !== id) })}
            disabled={isServingFromCache}
          />
          <IngredientMultiPicker
            label="Can include"
            selected={filters.can.map((id) => ({ ingredientId: id, ingredientName: ingredientName(id) }))}
            onAdd={(ingredient) => setFilters({ can: [...filters.can, ingredient.ingredientId] })}
            onRemove={(id) => setFilters({ can: filters.can.filter((c) => c !== id) })}
            disabled={isServingFromCache}
          />
        </div>
      )}

      {isLoading && !isReady && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && !isServingFromCache && <p className="text-sm text-destructive">Failed to load results.</p>}
      {isReady && (
        <CocktailSearchResults
          items={items}
          page={filters.page}
          onPageChange={setPage}
          nextDisabled={isServingFromCache}
        />
      )}
    </div>
  );
}

export default function CocktailsPage() {
  return (
    <Suspense>
      <CocktailSearchPageContent />
    </Suspense>
  );
}
