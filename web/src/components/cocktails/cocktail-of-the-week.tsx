"use client";

import { Martini } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCocktailSearch } from "@/hooks/use-cocktail-search";
import { pickCocktailOfTheWeek } from "@/lib/cocktail-of-the-week";

export function CocktailOfTheWeek() {
  const { items, isLoading, isError, isReady, isServingFromCache } = useCocktailSearch({
    scope: "all",
    must: [],
    can: [],
    page: 1,
  });

  if (isLoading && !isReady) {
    return <p className="text-sm text-muted-foreground">Loading...</p>;
  }

  if (isError && !isServingFromCache) {
    return <p className="text-sm text-destructive-text">Couldn&apos;t load this week&apos;s pick.</p>;
  }

  if (!isReady) {
    return null;
  }

  const pick = pickCocktailOfTheWeek(items, new Date());

  if (!pick) {
    return (
      <div className="flex flex-col items-center gap-2 py-12 text-center">
        <Martini className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">No specs yet — create your first one.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <h2 className="text-sm font-medium text-muted-foreground">Cocktail of the week</h2>
      {isServingFromCache && (
        <p className="text-sm text-muted-foreground">You&apos;re offline — showing the last cached pick.</p>
      )}
      <Link
        href={`/cocktails/${pick.id}`}
        className="rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
      >
        <Card className="transition-colors duration-(--duration-fast) hover:ring-ring/40">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span>{pick.name}</span>
              {pick.is_classic && <Badge>MixMasters</Badge>}
            </CardTitle>
          </CardHeader>
          {(pick.method || pick.glassware) && (
            <CardContent className="flex flex-col gap-1 text-sm text-muted-foreground">
              {pick.method && <span>{pick.method}</span>}
              {pick.glassware && <span>{pick.glassware}</span>}
            </CardContent>
          )}
        </Card>
      </Link>
    </div>
  );
}
