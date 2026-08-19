"use client";

import { Fragment } from "react";
import {
  useFieldArray,
  useFormState,
  useWatch,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { JiggerLine } from "@/components/ui/jigger-line";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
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
        <Fragment key={field.id}>
          {/* Between rows, not around them -- the jigger-line motif's own
              stated ideal use case (docs/design-system.md), replacing what
              a per-row border used to do structurally. */}
          {index > 0 && <JiggerLine />}
          <IngredientLineRow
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
        </Fragment>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => append({ ingredientId: "", ingredientName: "", category: "", qty: "", unit: "", notes: "" })}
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
  const category = useWatch({ control, name: `ingredients.${index}.category` });
  // Scoped to this row's own path -- each row only re-renders on its own
  // validation state, not every other line's.
  const { errors } = useFormState({ control, name: `ingredients.${index}` });
  const qtyError = errors.ingredients?.[index]?.qty?.message;
  const unitError = errors.ingredients?.[index]?.unit?.message;

  return (
    <div className="flex flex-wrap items-end gap-2 py-1">
      <div className="min-w-48 flex-1">
        <Label className="text-xs text-muted-foreground">
          {category || ingredientName || `Ingredient ${index + 1}`}
        </Label>
        <IngredientCombobox
          initialValue={ingredientName}
          aria-label={`Search ingredient for line ${index + 1}`}
          onItemSelect={({ ingredientId, ingredientName: name, category: cat }) => {
            setValue(`ingredients.${index}.ingredientId`, ingredientId, { shouldValidate: true });
            setValue(`ingredients.${index}.ingredientName`, name, { shouldValidate: true });
            setValue(`ingredients.${index}.category`, cat, { shouldValidate: true });
          }}
        />
      </div>
      {/* relative + absolute error text -- keeps a per-line error from
          growing this column's height and throwing off the row's
          items-end alignment (the move/remove icons and the other,
          error-free columns) the way an inline error paragraph would. */}
      <div className="relative w-20">
        <Label htmlFor={`ingredient-${index}-qty`}>Qty</Label>
        {/* docs/design-system.md "Tabular data formatting rules": mono
            face + tabular-nums, right-aligned quantity. */}
        <Input
          id={`ingredient-${index}-qty`}
          inputMode="decimal"
          className="text-right font-mono tabular-nums"
          aria-invalid={Boolean(qtyError)}
          {...register(`ingredients.${index}.qty`)}
        />
        {qtyError && (
          <p className="absolute top-full left-0 mt-0.5 text-xs whitespace-nowrap text-destructive-text">
            {qtyError}
          </p>
        )}
      </div>
      <div className="relative w-24">
        <Label htmlFor={`ingredient-${index}-unit`}>Unit</Label>
        {/* Left-aligned is Input's default -- only the mono face is new here. */}
        <Input
          id={`ingredient-${index}-unit`}
          className="font-mono"
          placeholder="ml"
          aria-invalid={Boolean(unitError)}
          {...register(`ingredients.${index}.unit`)}
        />
        {unitError && (
          <p className="absolute top-full left-0 mt-0.5 text-xs whitespace-nowrap text-destructive-text">
            {unitError}
          </p>
        )}
      </div>
      <div className="min-w-32 flex-1">
        <Label htmlFor={`ingredient-${index}-notes`}>Notes</Label>
        <Input id={`ingredient-${index}-notes`} {...register(`ingredients.${index}.notes`)} />
      </div>
      {/* gap-4, not gap-1: these are 28px buttons with a 44px invisible hit
          slop each (button.tsx's icon-sm before:-inset-2) -- a tighter gap
          would let adjacent hit zones overlap and risk mis-taps between
          Move up/down/Remove. */}
      <div className="flex gap-4">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Move ingredient up"
                disabled={!canMoveUp}
                onClick={onMoveUp}
              />
            }
          >
            ↑
          </TooltipTrigger>
          <TooltipContent>Move up</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Move ingredient down"
                disabled={!canMoveDown}
                onClick={onMoveDown}
              />
            }
          >
            ↓
          </TooltipTrigger>
          <TooltipContent>Move down</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            render={
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove ingredient" onClick={onRemove} />
            }
          >
            ✕
          </TooltipTrigger>
          <TooltipContent>Remove</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
