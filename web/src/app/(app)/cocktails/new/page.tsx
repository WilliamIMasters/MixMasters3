import { CocktailForm } from "@/components/cocktails/cocktail-form";

export default function NewCocktailPage() {
  return (
    <div className="flex flex-col gap-6">
      <CocktailForm mode="create" />
    </div>
  );
}
