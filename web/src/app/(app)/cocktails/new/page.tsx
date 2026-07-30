import { CreateCocktailForm } from "@/components/cocktails/create-cocktail-form";

export default function NewCocktailPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">New cocktail</h1>
      <CreateCocktailForm />
    </div>
  );
}
