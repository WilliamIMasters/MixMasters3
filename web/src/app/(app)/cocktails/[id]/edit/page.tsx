"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { CocktailDetailSkeleton } from "@/components/cocktails/cocktail-detail-skeleton";
import { CocktailForm } from "@/components/cocktails/cocktail-form";
import { useCanEditCocktail } from "@/hooks/use-can-edit-cocktail";
import { useCocktail } from "@/hooks/use-cocktail";
import { useIngredientCatalog } from "@/hooks/use-ingredient-catalog";
import type { CreateCocktailFormValues } from "@/lib/create-cocktail-schema";
import type { components } from "@/generated";

type CocktailResponse = components["schemas"]["CocktailResponse"];

function toFormValues(
  cocktail: CocktailResponse,
  ingredientName: (id: string) => string,
  ingredientCategory: (id: string) => string,
): CreateCocktailFormValues {
  return {
    name: cocktail.name,
    description: cocktail.description ?? undefined,
    method: cocktail.method ?? undefined,
    glassware: cocktail.glassware ?? undefined,
    ice: cocktail.ice ?? undefined,
    garnish: cocktail.garnish ?? undefined,
    prepNotes: cocktail.prep_notes ?? undefined,
    tags: cocktail.tags,
    collectionId: cocktail.collection_id ?? undefined,
    ownerContext: cocktail.org_id ? { kind: "org", orgId: cocktail.org_id } : { kind: "personal" },
    ingredients: [...cocktail.ingredients]
      .sort((a, b) => a.order_index - b.order_index)
      .map((line) => ({
        ingredientId: line.ingredient_id,
        ingredientName: ingredientName(line.ingredient_id),
        category: ingredientCategory(line.ingredient_id),
        qty: line.qty,
        unit: line.unit,
        notes: line.notes ?? undefined,
      })),
  };
}

export default function EditCocktailPage() {
  const params = useParams<{ id: string }>();
  const { data: cocktail, isLoading, isError } = useCocktail(params.id);
  const { ingredients: catalog } = useIngredientCatalog();
  const canEdit = useCanEditCocktail(cocktail);

  const ingredientName = (id: string) => catalog.find((i) => i.id === id)?.name ?? id;
  const ingredientCategory = (id: string) => catalog.find((i) => i.id === id)?.category ?? "";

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

  if (!canEdit) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-destructive-text">You don&apos;t have permission to edit this cocktail.</p>
        <Link href={`/cocktails/${cocktail.id}`} className="text-sm text-primary underline underline-offset-4">
          Back to spec
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <CocktailForm
        mode="edit"
        cocktailId={cocktail.id}
        initialValues={toFormValues(cocktail, ingredientName, ingredientCategory)}
      />
    </div>
  );
}
