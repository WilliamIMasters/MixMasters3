"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, type FieldErrors } from "react-hook-form";

import { ChipSelect } from "@/components/cocktails/chip-select";
import { GlasswareCombobox } from "@/components/cocktails/glassware-combobox";
import { IngredientLineEditor } from "@/components/cocktails/ingredient-line-editor";
import { MenuSelect } from "@/components/cocktails/menu-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCreateCocktail } from "@/hooks/use-create-cocktail";
import { useMyOrgs } from "@/hooks/use-my-orgs";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useUpdateCocktail } from "@/hooks/use-update-cocktail";
import { ICE_OPTIONS, METHOD_OPTIONS } from "@/lib/cocktail-options";
import { useCreateCocktailDraftStore } from "@/lib/create-cocktail-draft-store";
import {
  createCocktailSchema,
  toCreateCocktailRequest,
  toUpdateCocktailRequest,
  type CreateCocktailFormValues,
} from "@/lib/create-cocktail-schema";
import { roleAtLeast } from "@/lib/roles";

interface CocktailFormProps {
  mode: "create" | "edit";
  /** Required (and used) only in edit mode. */
  cocktailId?: string;
  /** Required (and used) only in edit mode -- the fetched cocktail, mapped
   * to this form's shape. Ignored in create mode, which seeds from the
   * persisted draft store instead. */
  initialValues?: CreateCocktailFormValues;
}

export function CocktailForm({ mode, cocktailId, initialValues }: CocktailFormProps) {
  const router = useRouter();
  const draft = useCreateCocktailDraftStore((s) => s.draft);
  const setDraft = useCreateCocktailDraftStore((s) => s.setDraft);
  const resetDraft = useCreateCocktailDraftStore((s) => s.resetDraft);
  const { data: orgs } = useMyOrgs();
  // Only orgs where this user can actually create a cocktail -- independent
  // of whichever org happens to be `currentOrgId` elsewhere in the app (that
  // global is for the /cocktails browse page's Org scope filter, unrelated
  // to this form).
  const eligibleOrgs = (orgs ?? []).filter((o) => roleAtLeast(o.role, "supervisor"));
  const [selectedOrgId, setSelectedOrgId] = useState<string | undefined>(
    mode === "create" && draft.ownerContext?.kind === "org" ? draft.ownerContext.orgId : undefined,
  );
  const createCocktail = useCreateCocktail();
  const updateCocktail = useUpdateCocktail();
  const isOnline = useOnlineStatus();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"details" | "ingredients">("details");

  const { control, register, handleSubmit, setValue, watch, formState } = useForm<CreateCocktailFormValues>({
    resolver: zodResolver(createCocktailSchema),
    defaultValues: mode === "edit" ? initialValues : draft,
  });

  useEffect(() => {
    // Draft persistence is a create-mode convenience (resume an unsaved new
    // spec later) -- edit sessions start from the real saved cocktail every
    // time, so there's nothing useful to autosave to the shared draft slot.
    if (mode !== "create") return;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const subscription = watch((values) => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => setDraft(values as CreateCocktailFormValues), 300);
    });
    return () => {
      subscription.unsubscribe();
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [mode, watch, setDraft]);

  const ownerContext = watch("ownerContext");
  const isPending = mode === "edit" ? updateCocktail.isPending : createCocktail.isPending;

  async function onSubmit(values: CreateCocktailFormValues) {
    setSubmitError(null);
    try {
      if (mode === "edit") {
        await updateCocktail.mutateAsync({ id: cocktailId as string, body: toUpdateCocktailRequest(values) });
        // replace, not push -- the edit form is superseded by this save, not a
        // page the user should land back on via Back.
        router.replace(`/cocktails/${cocktailId}`);
      } else {
        await createCocktail.mutateAsync(toCreateCocktailRequest(values));
        resetDraft();
        router.push("/");
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : `Failed to save cocktail`);
    }
  }

  // Name lives on the Details tab, ingredients on their own -- a failed
  // validation on a tab the user isn't looking at would otherwise be
  // invisible (docs/design-system.md: errors must state what happened,
  // not silently fail).
  function onInvalid(errors: FieldErrors<CreateCocktailFormValues>) {
    if (errors.name) {
      setActiveTab("details");
    } else if (errors.ingredients) {
      setActiveTab("ingredients");
    }
  }

  const ownerOptions = [
    { value: "personal" as const, label: "Personal" },
    {
      value: "org" as const,
      label: "Org",
      disabled: eligibleOrgs.length === 0,
      disabledReason: "Supervisor role required",
    },
  ];

  // Ownership (which org) is fixed at creation and not editable here -- the
  // org name shown is the cocktail's OWN org (from initialValues), not
  // whatever this form's local org picker last had selected.
  const editOrgName =
    mode === "edit" && ownerContext?.kind === "org"
      ? orgs?.find((o) => o.org_id === ownerContext.orgId)?.org_name
      : undefined;

  const ingredientCount = watch("ingredients").length;

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)} className="flex max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} />
        {formState.errors.name && (
          <p className="text-sm text-destructive-text">{formState.errors.name.message}</p>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "details" | "ingredients")}>
        <TabsList variant="line">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="ingredients">Ingredients{ingredientCount > 0 && ` (${ingredientCount})`}</TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="flex flex-col gap-6 pt-4">
          {mode === "create" ? (
            <>
              <ChipSelect
                label="Create for"
                options={ownerOptions}
                value={ownerContext?.kind}
                onChange={(kind) => {
                  if (kind === "org") {
                    const orgId = selectedOrgId ?? eligibleOrgs[0]?.org_id;
                    setSelectedOrgId(orgId);
                    setValue("ownerContext", orgId ? { kind: "org", orgId } : { kind: "personal" });
                  } else {
                    setSelectedOrgId(undefined);
                    setValue("ownerContext", { kind: "personal" });
                    setValue("collectionId", undefined);
                  }
                }}
              />
              {ownerContext?.kind === "org" && (
                <div className="flex flex-col gap-1.5">
                  <Label>Org</Label>
                  <Select
                    value={selectedOrgId}
                    onValueChange={(orgId) => {
                      setSelectedOrgId(orgId as string);
                      setValue("ownerContext", { kind: "org", orgId: orgId as string });
                      setValue("collectionId", undefined);
                    }}
                    items={eligibleOrgs.map((o) => ({ value: o.org_id, label: o.org_name }))}
                  >
                    <SelectTrigger aria-label="Org">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {eligibleOrgs.map((o) => (
                        <SelectItem key={o.org_id} value={o.org_id}>
                          {o.org_name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {selectedOrgId && (
                <div className="flex flex-col gap-1.5">
                  <Label>Menu</Label>
                  <MenuSelect
                    orgId={selectedOrgId}
                    value={watch("collectionId")}
                    onChange={(value) => setValue("collectionId", value)}
                    aria-label="Menu"
                  />
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-muted-foreground">
                {ownerContext?.kind === "org" ? `Editing an org spec${editOrgName ? ` for ${editOrgName}` : ""}` : "Editing a personal spec"}
              </p>
              {ownerContext?.kind === "org" && (
                <div className="flex flex-col gap-1.5">
                  <Label>Menu</Label>
                  <MenuSelect
                    orgId={ownerContext.orgId}
                    value={watch("collectionId")}
                    onChange={(value) => setValue("collectionId", value)}
                    aria-label="Menu"
                  />
                </div>
              )}
            </div>
          )}

          <ChipSelect
            label="Method"
            options={METHOD_OPTIONS.map((m) => ({ value: m, label: m }))}
            value={watch("method") as (typeof METHOD_OPTIONS)[number] | undefined}
            onChange={(value) => setValue("method", value)}
          />
          <div className="flex flex-col gap-1.5">
            <Label>Glassware</Label>
            <GlasswareCombobox
              aria-label="Glassware"
              value={watch("glassware") ?? ""}
              onChange={(v) => setValue("glassware", v)}
            />
          </div>
          <ChipSelect
            label="Ice"
            options={ICE_OPTIONS.map((i) => ({ value: i, label: i }))}
            value={watch("ice") as (typeof ICE_OPTIONS)[number] | undefined}
            onChange={(value) => setValue("ice", value)}
          />

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="garnish">Garnish</Label>
            <Input id="garnish" {...register("garnish")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="prepNotes">Steps</Label>
            <Input id="prepNotes" {...register("prepNotes")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="tags">Tags (comma-separated)</Label>
            <Input
              id="tags"
              defaultValue={(mode === "edit" ? initialValues?.tags : draft.tags)?.join(", ") ?? ""}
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
        </TabsContent>

        <TabsContent value="ingredients" className="pt-4">
          <IngredientLineEditor control={control} register={register} setValue={setValue} />
          {/* Only the array-empty case, not "some line has a field error" --
              those are shown inline under the offending Qty/Unit input by
              IngredientLineEditor itself. formState.errors.ingredients is
              truthy for both cases, so it can't be used as the condition here. */}
          {ingredientCount === 0 && formState.errors.ingredients && (
            <p className="text-sm text-destructive-text">At least one ingredient is required</p>
          )}
        </TabsContent>
      </Tabs>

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
        <Button type="submit" disabled={isPending || !isOnline}>
          {isPending ? "Saving..." : mode === "edit" ? "Save changes" : "Save cocktail"}
        </Button>
      </div>
    </form>
  );
}
