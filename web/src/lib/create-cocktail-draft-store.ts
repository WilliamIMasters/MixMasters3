import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface DraftIngredientLine {
  ingredientId: string;
  ingredientName: string;
  qty: string;
  unit: string;
  notes?: string;
}

export interface CreateCocktailDraft {
  name: string;
  description?: string;
  method?: string;
  glassware?: string;
  ice?: string;
  garnish?: string;
  prepNotes?: string;
  tags: string[];
  ownerContext: { kind: "personal" } | { kind: "org"; orgId: string };
  ingredients: DraftIngredientLine[];
}

export const EMPTY_DRAFT: CreateCocktailDraft = {
  name: "",
  tags: [],
  ownerContext: { kind: "personal" },
  ingredients: [],
};

interface CreateCocktailDraftState {
  draft: CreateCocktailDraft;
  setDraft: (draft: CreateCocktailDraft) => void;
  resetDraft: () => void;
}

export const useCreateCocktailDraftStore = create<CreateCocktailDraftState>()(
  persist(
    (set) => ({
      draft: EMPTY_DRAFT,
      setDraft: (draft) => set({ draft }),
      resetDraft: () => set({ draft: EMPTY_DRAFT }),
    }),
    {
      name: "cocktail-spec-create-draft",
    },
  ),
);
