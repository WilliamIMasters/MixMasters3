"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

import { RoleGate } from "@/components/role-gate";
import { CocktailSearchResults } from "@/components/cocktails/cocktail-search-results";
import { EditMenuDialog } from "@/components/orgs/edit-menu-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useCollection } from "@/hooks/use-collection";
import { useCollectionCocktails } from "@/hooks/use-collection-cocktails";
import { useDeleteMenu } from "@/hooks/use-delete-menu";
import { useOnlineStatus } from "@/hooks/use-online-status";

/**
 * Menu detail screen (`/orgs/[orgId]/menus/[menuId]`) -- previously
 * deferred entirely (orgs-ui-design.md §3.2: "a separate screen outside
 * this doc's scope"), so `MenuListItem`'s link 404'd until now.
 *
 * Read-only cocktail list + rename/delete the menu itself (both
 * supervisor+ gated, matching collections' existing role matrix).
 * Adding/removing cocktails from a menu still happens via a cocktail's own
 * create/edit form (its `collection_id` field) -- not duplicated here.
 *
 * No offline/Dexie caching for this screen -- explicitly out of scope,
 * Milestone G only ever cached org/member/collection *lists*, not a single
 * collection's detail+cocktails.
 */
export default function MenuDetailPage() {
  const params = useParams<{ orgId: string; menuId: string }>();
  const { orgId, menuId } = params;
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isOnline = useOnlineStatus();

  const { data: collection, isLoading: collectionLoading, isError: collectionError } = useCollection(menuId);
  const { data: cocktailsPage, isLoading: cocktailsLoading } = useCollectionCocktails(orgId, menuId, page);
  const deleteMenu = useDeleteMenu(orgId);

  if (collectionLoading) {
    return (
      <div className="flex max-w-2xl flex-col gap-2" role="status" aria-label="Loading menu">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    );
  }

  if (collectionError || !collection) {
    return (
      <p className="text-sm text-destructive-text">
        Couldn&apos;t load this menu — check the link or your access.
      </p>
    );
  }

  const items = cocktailsPage?.items ?? [];

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{collection.name}</h1>
          {collection.description && <p className="text-sm text-muted-foreground">{collection.description}</p>}
        </div>
        <RoleGate minRole="supervisor">
          <div className="flex items-center gap-2">
            <EditMenuDialog orgId={orgId} collection={collection} />
            <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
              <DialogTrigger render={<Button type="button" variant="destructive" size="sm" />}>
                <Trash2 data-icon="inline-start" aria-hidden="true" />
                Delete
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Delete {collection.name}?</DialogTitle>
                  <DialogDescription>
                    This can&apos;t be undone, but its cocktails aren&apos;t deleted -- they&apos;re just no
                    longer part of this menu.
                  </DialogDescription>
                </DialogHeader>
                {!isOnline && (
                  <p className="text-sm text-muted-foreground">You&apos;re offline — connect to delete this menu.</p>
                )}
                {deleteMenu.isError && (
                  <p className="text-sm text-destructive-text">Couldn&apos;t delete — {deleteMenu.error.message}</p>
                )}
                <DialogFooter>
                  <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={deleteMenu.isPending || !isOnline}
                    onClick={() => {
                      deleteMenu.mutate(collection.id, {
                        onSuccess: () => router.push(`/orgs/${orgId}?tab=menus`),
                      });
                    }}
                  >
                    {deleteMenu.isPending ? "Deleting…" : "Delete menu"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </RoleGate>
      </div>

      {cocktailsLoading ? (
        <div role="status" aria-label="Loading cocktails" className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <CocktailSearchResults items={items} page={page} onPageChange={setPage} />
      )}
    </div>
  );
}
