import { describe, expect, it } from "vitest";

import { createCocktailSchema, toCreateCocktailRequest, toUpdateCocktailRequest } from "./create-cocktail-schema";

const VALID = {
  name: "Old Fashioned",
  tags: [],
  ownerContext: { kind: "personal" as const },
  ingredients: [
    { ingredientId: "11111111-1111-4111-8111-111111111111", ingredientName: "Bourbon", qty: "60", unit: "ml" },
  ],
};

describe("createCocktailSchema", () => {
  it("accepts a minimal valid payload", () => {
    const result = createCocktailSchema.safeParse(VALID);
    expect(result.success).toBe(true);
  });

  it("rejects an empty ingredients list", () => {
    const result = createCocktailSchema.safeParse({ ...VALID, ingredients: [] });
    expect(result.success).toBe(false);
  });

  it("rejects a unit longer than 32 characters", () => {
    const result = createCocktailSchema.safeParse({
      ...VALID,
      ingredients: [{ ...VALID.ingredients[0], unit: "x".repeat(33) }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects a non-numeric or non-positive qty", () => {
    expect(
      createCocktailSchema.safeParse({
        ...VALID,
        ingredients: [{ ...VALID.ingredients[0], qty: "not-a-number" }],
      }).success,
    ).toBe(false);
    expect(
      createCocktailSchema.safeParse({
        ...VALID,
        ingredients: [{ ...VALID.ingredients[0], qty: "0" }],
      }).success,
    ).toBe(false);
  });

  it("rejects a blank name", () => {
    const result = createCocktailSchema.safeParse({ ...VALID, name: "" });
    expect(result.success).toBe(false);
  });

  it("requires an orgId when ownerContext.kind is 'org'", () => {
    const result = createCocktailSchema.safeParse({
      ...VALID,
      ownerContext: { kind: "org" },
    });
    expect(result.success).toBe(false);
  });
});

describe("toCreateCocktailRequest", () => {
  it("passes qty through as a string and derives order_index from array position", () => {
    const values = createCocktailSchema.parse({
      ...VALID,
      ingredients: [
        { ingredientId: "11111111-1111-4111-8111-111111111111", ingredientName: "Bourbon", qty: "60", unit: "ml" },
        { ingredientId: "22222222-2222-4222-8222-222222222222", ingredientName: "Bitters", qty: "2", unit: "dash" },
      ],
    });

    const request = toCreateCocktailRequest(values);

    expect(request.ingredients).toEqual([
      { ingredient_id: "11111111-1111-4111-8111-111111111111", qty: "60", unit: "ml", order_index: 0, notes: null },
      { ingredient_id: "22222222-2222-4222-8222-222222222222", qty: "2", unit: "dash", order_index: 1, notes: null },
    ]);
  });

  it("omits org_id for a personal cocktail and sets it for an org cocktail", () => {
    const personal = createCocktailSchema.parse(VALID);
    expect(toCreateCocktailRequest(personal).org_id).toBeNull();

    const org = createCocktailSchema.parse({
      ...VALID,
      ownerContext: { kind: "org", orgId: "33333333-3333-4333-8333-333333333333" },
    });
    expect(toCreateCocktailRequest(org).org_id).toBe("33333333-3333-4333-8333-333333333333");
  });

  it("carries collectionId through as collection_id for an org cocktail, ignores it for a personal one", () => {
    const org = createCocktailSchema.parse({
      ...VALID,
      ownerContext: { kind: "org", orgId: "33333333-3333-4333-8333-333333333333" },
      collectionId: "44444444-4444-4444-8444-444444444444",
    });
    expect(toCreateCocktailRequest(org).collection_id).toBe("44444444-4444-4444-8444-444444444444");

    const personal = createCocktailSchema.parse({ ...VALID, collectionId: "44444444-4444-4444-8444-444444444444" });
    expect(toCreateCocktailRequest(personal).collection_id).toBeNull();
  });
});

describe("toUpdateCocktailRequest", () => {
  it("has no org_id field -- ownership isn't editable via this request", () => {
    const values = createCocktailSchema.parse(VALID);
    expect(toUpdateCocktailRequest(values)).not.toHaveProperty("org_id");
  });

  it("carries an existing collectionId through so it isn't silently cleared on save", () => {
    const values = createCocktailSchema.parse({
      ...VALID,
      collectionId: "44444444-4444-4444-8444-444444444444",
    });
    expect(toUpdateCocktailRequest(values).collection_id).toBe("44444444-4444-4444-8444-444444444444");
  });

  it("defaults collection_id to null when the cocktail has no collection", () => {
    const values = createCocktailSchema.parse(VALID);
    expect(toUpdateCocktailRequest(values).collection_id).toBeNull();
  });
});
