"use client";

import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { components } from "@/generated";

type CocktailResult = components["schemas"]["CocktailResponse"];

// SearchResponse has no total-count/has-more field -- `items.length ===
// PAGE_SIZE` is the documented heuristic for whether a "Next" page might
// exist, matching the backend's own page size, not an oversight.
const PAGE_SIZE = 20;

interface CocktailSearchResultsProps {
  items: CocktailResult[];
  page: number;
  onPageChange: (page: number) => void;
  /** Forces Next off regardless of item count -- only page 1 is ever
   * cached, so there's nothing to page into while offline. */
  nextDisabled?: boolean;
}

export function CocktailSearchResults({ items, page, onPageChange, nextDisabled }: CocktailSearchResultsProps) {
  return (
    <div className="flex flex-col gap-4">
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No cocktails match these filters.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((cocktail) => (
            <Link
              key={cocktail.id}
              href={`/cocktails/${cocktail.id}`}
              className="rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
            >
              <Card className="transition-colors duration-(--duration-fast) hover:ring-ring/40">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between gap-2">
                    <span>{cocktail.name}</span>
                    {cocktail.is_classic && <Badge>MixMasters</Badge>}
                  </CardTitle>
                </CardHeader>
                {(cocktail.method || cocktail.glassware) && (
                  <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
                    {cocktail.method && <span>{cocktail.method}</span>}
                    {cocktail.glassware && <span>{cocktail.glassware}</span>}
                  </CardContent>
                )}
              </Card>
            </Link>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Prev
        </Button>
        <span className="text-sm text-muted-foreground">Page {page}</span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={nextDisabled || items.length < PAGE_SIZE}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
