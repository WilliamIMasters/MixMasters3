"use client";

import { Fragment } from "react";
import { useParams } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { JiggerLine } from "@/components/ui/jigger-line";
import { useCocktail } from "@/hooks/use-cocktail";
import { useIngredientCatalog } from "@/hooks/use-ingredient-catalog";

export default function CocktailDetailPage() {
  const params = useParams<{ id: string }>();
  const { data: cocktail, isLoading, isError } = useCocktail(params.id);
  const { ingredients: catalog } = useIngredientCatalog();

  const ingredientName = (id: string) => catalog.find((i) => i.id === id)?.name ?? id;

  if (isLoading) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (isError || !cocktail) {
    return (
      <p className="text-sm text-destructive-text">
        Couldn&apos;t load this cocktail — check the link or your access.
      </p>
    );
  }

  const sortedIngredients = [...cocktail.ingredients].sort((a, b) => a.order_index - b.order_index);

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">{cocktail.name}</h1>
        {cocktail.is_classic && <Badge>Classic</Badge>}
      </div>

      {(cocktail.method || cocktail.glassware || cocktail.ice) && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
          {cocktail.method && <span>{cocktail.method}</span>}
          {cocktail.glassware && <span>{cocktail.glassware}</span>}
          {cocktail.ice && <span>{cocktail.ice} ice</span>}
        </div>
      )}

      {cocktail.description && <p className="text-sm text-muted-foreground">{cocktail.description}</p>}

      {sortedIngredients.length > 0 && (
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Ingredients</span>
          {sortedIngredients.map((line, index) => (
            <Fragment key={`${line.ingredient_id}-${index}`}>
              {index > 0 && <JiggerLine />}
              <div className="flex flex-wrap items-baseline justify-between gap-2 py-1">
                <span>{ingredientName(line.ingredient_id)}</span>
                {/* Fixed-width qty/unit columns, not just an inline blob --
                    docs/design-system.md: "right-align quantity, left-align
                    units, creates a clean vertical seam down the list."
                    text-align only works with something to align against. */}
                <span className="flex gap-2 font-mono tabular-nums">
                  <span className="w-12 text-right">{line.qty}</span>
                  <span className="w-16 text-left">{line.unit}</span>
                </span>
              </div>
              {line.notes && <p className="text-xs text-muted-foreground">{line.notes}</p>}
            </Fragment>
          ))}
        </div>
      )}

      {cocktail.garnish && (
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Garnish</span>
          <p className="text-sm text-muted-foreground">{cocktail.garnish}</p>
        </div>
      )}
      {cocktail.prep_notes && (
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium">Prep notes</span>
          <p className="text-sm text-muted-foreground">{cocktail.prep_notes}</p>
        </div>
      )}
      {cocktail.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {cocktail.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
      )}
    </div>
  );
}
