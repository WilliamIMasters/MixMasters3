import { Skeleton } from "@/components/ui/skeleton";

export function CocktailDetailSkeleton() {
  return (
    <div role="status" aria-label="Loading cocktail" className="flex max-w-2xl flex-col gap-6">
      <Skeleton className="h-8 w-8 rounded-md" />
      <Skeleton className="h-8 w-2/3" />
      <Skeleton className="h-4 w-1/3" />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-full" />
      </div>
    </div>
  );
}
