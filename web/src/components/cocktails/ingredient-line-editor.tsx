"use client";

import {
  useFieldArray,
  useWatch,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { CreateCocktailFormValues } from "@/lib/create-cocktail-schema";

import { IngredientCombobox } from "./ingredient-combobox";

interface IngredientLineEditorProps {
  control: Control<CreateCocktailFormValues>;
  register: UseFormRegister<CreateCocktailFormValues>;
  setValue: UseFormSetValue<CreateCocktailFormValues>;
}

export function IngredientLineEditor({ control, register, setValue }: IngredientLineEditorProps) {
  const { fields, append, remove, swap } = useFieldArray({ control, name: "ingredients" });

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium">Ingredients</span>
      {fields.map((field, index) => (
        <IngredientLineRow
          key={field.id}
          control={control}
          register={register}
          setValue={setValue}
          index={index}
          canMoveUp={index > 0}
          canMoveDown={index < fields.length - 1}
          onMoveUp={() => swap(index, index - 1)}
          onMoveDown={() => swap(index, index + 1)}
          onRemove={() => remove(index)}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => append({ ingredientId: "", ingredientName: "", qty: "", unit: "", notes: "" })}
      >
        Add ingredient line
      </Button>
    </div>
  );
}

interface IngredientLineRowProps {
  control: Control<CreateCocktailFormValues>;
  register: UseFormRegister<CreateCocktailFormValues>;
  setValue: UseFormSetValue<CreateCocktailFormValues>;
  index: number;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
}

function IngredientLineRow({
  control,
  register,
  setValue,
  index,
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onRemove,
}: IngredientLineRowProps) {
  const ingredientName = useWatch({ control, name: `ingredients.${index}.ingredientName` });

  return (
    <div className="flex flex-wrap items-end gap-2 rounded-lg border border-input p-2">
      <div className="min-w-48 flex-1">
        <Label>{ingredientName || `Ingredient ${index + 1}`}</Label>
        <IngredientCombobox
          aria-label={`Search ingredient for line ${index + 1}`}
          onItemSelect={({ ingredientId, ingredientName: name }) => {
            setValue(`ingredients.${index}.ingredientId`, ingredientId, { shouldValidate: true });
            setValue(`ingredients.${index}.ingredientName`, name, { shouldValidate: true });
          }}
        />
      </div>
      <div className="w-20">
        <Label htmlFor={`ingredient-${index}-qty`}>Qty</Label>
        <Input id={`ingredient-${index}-qty`} inputMode="decimal" {...register(`ingredients.${index}.qty`)} />
      </div>
      <div className="w-24">
        <Label htmlFor={`ingredient-${index}-unit`}>Unit</Label>
        <Input id={`ingredient-${index}-unit`} {...register(`ingredients.${index}.unit`)} />
      </div>
      <div className="min-w-32 flex-1">
        <Label htmlFor={`ingredient-${index}-notes`}>Notes</Label>
        <Input id={`ingredient-${index}-notes`} {...register(`ingredients.${index}.notes`)} />
      </div>
      <div className="flex gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Move ingredient up"
          disabled={!canMoveUp}
          onClick={onMoveUp}
        >
          ↑
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Move ingredient down"
          disabled={!canMoveDown}
          onClick={onMoveDown}
        >
          ↓
        </Button>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove ingredient" onClick={onRemove}>
          ✕
        </Button>
      </div>
    </div>
  );
}
