import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-24">
      <h1 className="text-2xl font-semibold">Cocktail Spec App</h1>
      <p className="text-muted-foreground">
        Phase 0 scaffold — business logic lands in later milestones.
      </p>
      <Button>Placeholder</Button>
    </main>
  );
}
