"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Fragment, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { JiggerLine } from "@/components/ui/jigger-line";
import { CocktailDetailSkeleton } from "@/components/cocktails/cocktail-detail-skeleton";
import { useCanEditCocktail } from "@/hooks/use-can-edit-cocktail";
import { useCocktail } from "@/hooks/use-cocktail";
import { useDeleteCocktail } from "@/hooks/use-delete-cocktail";
import { useIngredientCatalog } from "@/hooks/use-ingredient-catalog";

export default function CocktailDetailPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data: cocktail, isLoading, isError } = useCocktail(params.id);
  const { ingredients: catalog } = useIngredientCatalog();
  const canEdit = useCanEditCocktail(cocktail);
  const deleteCocktail = useDeleteCocktail();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const ingredientName = (id: string) => catalog.find((i) => i.id === id)?.name ?? id;

  if (isLoading) {
    return <CocktailDetailSkeleton />;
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
        <div className="flex items-center gap-2">
          {cocktail.is_classic && <Badge>MixMasters</Badge>}
          {canEdit && (
            <>
              {/* replace, not a normal push -- this view and the edit form
                  are the same logical page (there's no separate Cancel
                  affordance in edit mode), so they share one history entry.
                  Saving replaces that same entry again (cocktail-form.tsx),
                  so a single Back press from the post-save view returns to
                  wherever the user was before opening this cocktail at all,
                  not to a stale intermediate view/edit step. */}
              <Link
                href={`/cocktails/${cocktail.id}/edit`}
                replace
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <Pencil data-icon="inline-start" aria-hidden="true" />
                Edit
              </Link>
              <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <DialogTrigger render={<Button type="button" variant="destructive" size="sm" />}>
                  <Trash2 data-icon="inline-start" aria-hidden="true" />
                  Delete
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Delete {cocktail.name}?</DialogTitle>
                    <DialogDescription>This can&apos;t be undone.</DialogDescription>
                  </DialogHeader>
                  {deleteCocktail.isError && (
                    <p className="text-sm text-destructive-text">
                      Couldn&apos;t delete — {deleteCocktail.error.message}
                    </p>
                  )}
                  <DialogFooter>
                    <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
                    <Button
                      type="button"
                      variant="destructive"
                      disabled={deleteCocktail.isPending}
                      onClick={() => {
                        deleteCocktail.mutate(cocktail.id, {
                          // replace, not push -- this detail page is now a
                          // dead resource, not a page Back should return to.
                          onSuccess: () => router.replace("/cocktails"),
                        });
                      }}
                    >
                      {deleteCocktail.isPending ? "Deleting…" : "Delete spec"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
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
          <span className="text-sm font-medium">Steps</span>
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
