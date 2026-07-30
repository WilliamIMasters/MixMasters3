import { CocktailOfTheWeek } from "@/components/cocktails/cocktail-of-the-week";

export default function HomePage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Welcome</h1>
        <p className="text-muted-foreground">
          Create a new spec, or browse My Specs, Org Specs, and Mix Masters Classics.
        </p>
      </div>

      <CocktailOfTheWeek />
    </div>
  );
}
