"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { ChipSelect } from "@/components/cocktails/chip-select";
import { IngredientLineEditor } from "@/components/cocktails/ingredient-line-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateCocktail } from "@/hooks/use-create-cocktail";
import { useCurrentRole } from "@/hooks/use-current-role";
import { useMyOrgs } from "@/hooks/use-my-orgs";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useAuthStore } from "@/lib/auth-store";
import { GLASSWARE_OPTIONS, ICE_OPTIONS, METHOD_OPTIONS } from "@/lib/cocktail-options";
import { useCreateCocktailDraftStore } from "@/lib/create-cocktail-draft-store";
import {
  createCocktailSchema,
  toCreateCocktailRequest,
  type CreateCocktailFormValues,
} from "@/lib/create-cocktail-schema";
import { roleAtLeast } from "@/lib/roles";

export function CreateCocktailForm() {
  const router = useRouter();
  const draft = useCreateCocktailDraftStore((s) => s.draft);
  const setDraft = useCreateCocktailDraftStore((s) => s.setDraft);
  const resetDraft = useCreateCocktailDraftStore((s) => s.resetDraft);
  const currentOrgId = useAuthStore((s) => s.currentOrgId);
  const { data: orgs } = useMyOrgs();
  const currentRole = useCurrentRole();
  const currentOrg = orgs?.find((o) => o.org_id === currentOrgId);
  const createCocktail = useCreateCocktail();
  const isOnline = useOnlineStatus();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { control, register, handleSubmit, setValue, watch, formState } = useForm<CreateCocktailFormValues>({
    resolver: zodResolver(createCocktailSchema),
    defaultValues: draft,
  });

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const subscription = watch((values) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => setDraft(values as CreateCocktailFormValues), 300);
    });
    return () => {
      subscription.unsubscribe();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [watch, setDraft]);

  const ownerContext = watch("ownerContext");

  async function onSubmit(values: CreateCocktailFormValues) {
    setSubmitError(null);
    try {
      // /cocktails/[id] view lands in milestone 9; redirect home for now.
      await createCocktail.mutateAsync(toCreateCocktailRequest(values));
      resetDraft();
      router.push("/");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to create cocktail");
    }
  }

  const ownerOptions = [
    { value: "personal" as const, label: "Personal" },
    {
      value: "org" as const,
      label: currentOrg ? `Org: ${currentOrg.org_name}` : "Org",
      disabled: !currentOrg || !roleAtLeast(currentRole, "supervisor"),
      disabledReason: !currentOrg ? "Select an org first" : "Supervisor role required",
    },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} />
        {formState.errors.name && (
          <p className="text-sm text-destructive-text">{formState.errors.name.message}</p>
        )}
      </div>

      <ChipSelect
        label="Create for"
        options={ownerOptions}
        value={ownerContext?.kind}
        onChange={(kind) => {
          if (kind === "org" && currentOrg) {
            setValue("ownerContext", { kind: "org", orgId: currentOrg.org_id });
          } else {
            setValue("ownerContext", { kind: "personal" });
          }
        }}
      />

      <ChipSelect
        label="Method"
        options={METHOD_OPTIONS.map((m) => ({ value: m, label: m }))}
        value={watch("method") as (typeof METHOD_OPTIONS)[number] | undefined}
        onChange={(value) => setValue("method", value)}
      />
      <ChipSelect
        label="Glassware"
        options={GLASSWARE_OPTIONS.map((g) => ({ value: g, label: g }))}
        value={watch("glassware") as (typeof GLASSWARE_OPTIONS)[number] | undefined}
        onChange={(value) => setValue("glassware", value)}
      />
      <ChipSelect
        label="Ice"
        options={ICE_OPTIONS.map((i) => ({ value: i, label: i }))}
        value={watch("ice") as (typeof ICE_OPTIONS)[number] | undefined}
        onChange={(value) => setValue("ice", value)}
      />

      <IngredientLineEditor control={control} register={register} setValue={setValue} />
      {formState.errors.ingredients && (
        <p className="text-sm text-destructive-text">
          {formState.errors.ingredients.message ?? "At least one ingredient is required"}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="garnish">Garnish</Label>
        <Input id="garnish" {...register("garnish")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="prepNotes">Prep notes</Label>
        <Input id="prepNotes" {...register("prepNotes")} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tags">Tags (comma-separated)</Label>
        <Input
          id="tags"
          defaultValue={draft.tags.join(", ")}
          onChange={(e) =>
            setValue(
              "tags",
              e.target.value
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
            )
          }
        />
      </div>

      {/* Sticky on mobile (thumb-reachable, docs/design-system.md's
          "Primary actions on mobile" rule), a normal inline block from the
          --bp-desktop breakpoint up, where the doc says the sticky bar
          "becomes a normal inline action row." bottom-16 (not bottom-0)
          docks it directly above the global BottomNav (h-16) instead of
          underneath it. */}
      <div className="sticky bottom-16 z-(--z-sticky) flex flex-col gap-2 border-t border-border bg-background py-3 lg:static lg:border-0 lg:bg-transparent lg:py-0">
        {!isOnline && (
          <p className="text-sm text-muted-foreground">You&apos;re offline — connect to save this cocktail.</p>
        )}
        {submitError && <p className="text-sm text-destructive-text">{submitError}</p>}
        <Button type="submit" disabled={createCocktail.isPending || !isOnline}>
          {createCocktail.isPending ? "Saving..." : "Save cocktail"}
        </Button>
      </div>
    </form>
  );
}
