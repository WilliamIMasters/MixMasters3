import { z } from "zod";

import type { components } from "@/generated";

// Mirrors the backend's `validator` constraints on CreateCocktailRequest /
// IngredientLineRequest (api/crates/api/src/cocktails/handlers.rs) so
// invalid input is caught client-side before a round trip.
export const createCocktailSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  method: z.string().optional(),
  glassware: z.string().optional(),
  ice: z.string().optional(),
  garnish: z.string().optional(),
  prepNotes: z.string().optional(),
  // No `.default([])` here -- that creates a zod input/output type split
  // that trips up zodResolver's generics. The draft store already seeds
  // `tags: []` as the RHF default value, so a schema-level default would be
  // redundant anyway.
  tags: z.array(z.string()),
  ownerContext: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("personal") }),
    z.object({ kind: z.literal("org"), orgId: z.uuid() }),
  ]),
  // Menu (collection) the cocktail belongs to within its org -- undefined
  // means "Unsorted" (no collection). Irrelevant for personal cocktails.
  collectionId: z.uuid().optional(),
  ingredients: z
    .array(
      z.object({
        ingredientId: z.uuid(),
        ingredientName: z.string(),
        // Form-only, like ingredientName -- never sent on the wire (the
        // backend already derives it from ingredientId). Optional because
        // pre-existing edit-mode lines may predate this field.
        category: z.string().optional(),
        // Kept as a string (not z.coerce.number()) to avoid an input/output
        // type split for RHF's form values -- the backend already expects
        // qty as a numeric string on the wire (its Decimal field), so no
        // conversion is needed either way.
        qty: z.string().refine(
          (v) => Number.isFinite(Number(v)) && Number(v) > 0,
          { message: "Required" },
        ),
        // Empty defaults to "ml" (the common case) rather than failing
        // validation -- ingredient-line-editor.tsx shows "ml" as a
        // placeholder, not a real pre-filled value, so this is what actually
        // makes that placeholder "used if not overridden".
        unit: z.string().max(32).transform((v) => v.trim() || "ml"),
        notes: z.string().optional(),
      }),
    )
    .min(1),
});

export type CreateCocktailFormValues = z.infer<typeof createCocktailSchema>;

export function toCreateCocktailRequest(
  values: CreateCocktailFormValues,
): components["schemas"]["CreateCocktailRequest"] {
  return {
    name: values.name,
    description: values.description || null,
    method: values.method || null,
    glassware: values.glassware || null,
    ice: values.ice || null,
    garnish: values.garnish || null,
    prep_notes: values.prepNotes || null,
    tags: values.tags,
    org_id: values.ownerContext.kind === "org" ? values.ownerContext.orgId : null,
    collection_id: values.ownerContext.kind === "org" ? (values.collectionId ?? null) : null,
    ingredients: values.ingredients.map((line, index) => ({
      ingredient_id: line.ingredientId,
      qty: line.qty,
      unit: line.unit,
      order_index: index,
      notes: line.notes || null,
    })),
  };
}

/**
 * Ownership (org_id) is fixed at creation and isn't part of
 * UpdateCocktailRequest -- `values.ownerContext` exists on this shared form
 * shape only to seed the read-only "editing a personal/org spec" context
 * line, never sent on update.
 */
export function toUpdateCocktailRequest(
  values: CreateCocktailFormValues,
): components["schemas"]["UpdateCocktailRequest"] {
  return {
    name: values.name,
    description: values.description || null,
    method: values.method || null,
    glassware: values.glassware || null,
    ice: values.ice || null,
    garnish: values.garnish || null,
    prep_notes: values.prepNotes || null,
    tags: values.tags,
    collection_id: values.collectionId ?? null,
    ingredients: values.ingredients.map((line, index) => ({
      ingredient_id: line.ingredientId,
      qty: line.qty,
      unit: line.unit,
      order_index: index,
      notes: line.notes || null,
    })),
  };
}
