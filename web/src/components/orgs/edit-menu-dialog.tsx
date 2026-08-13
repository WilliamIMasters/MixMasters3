"use client";

import { type FormEvent, useState } from "react";

import { RoleGate } from "@/components/role-gate";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { useUpdateMenu } from "@/hooks/use-update-menu";
import type { components } from "@/generated";

type Collection = components["schemas"]["CollectionResponse"];

/**
 * Renames a menu -- role-gated `supervisor`+, matching "Create / rename /
 * delete -- supervisor+" for collections (orgs-ui-design.md §3.3). Modeled
 * closely on `CreateMenuButton`'s dialog, but pre-filled from the existing
 * `collection` and calling `useUpdateMenu` (PATCH) instead of create.
 */
export function EditMenuDialog({ orgId, collection }: { orgId: string; collection: Collection }) {
  return (
    <RoleGate minRole="supervisor">
      <EditMenuDialogInner orgId={orgId} collection={collection} />
    </RoleGate>
  );
}

function EditMenuDialogInner({ orgId, collection }: { orgId: string; collection: Collection }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(collection.name);
  const [description, setDescription] = useState(collection.description ?? "");
  const updateMenu = useUpdateMenu(orgId, collection.id);
  const isOnline = useOnlineStatus();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      // Re-sync to the latest server values every time the dialog opens,
      // not just on mount -- `collection` can change between opens (e.g.
      // after a previous rename).
      setName(collection.name);
      setDescription(collection.description ?? "");
      updateMenu.reset();
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    updateMenu.mutate(
      { name: trimmedName, description: description.trim() || null },
      { onSuccess: () => handleOpenChange(false) },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button type="button" variant="outline" size="sm" />}>Rename</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Rename menu</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-menu-name">Name</Label>
            <Input
              id="edit-menu-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={200}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="edit-menu-description">Description (optional)</Label>
            <Input
              id="edit-menu-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          {!isOnline && (
            <p className="text-sm text-muted-foreground">You&apos;re offline — connect to rename this menu.</p>
          )}
          {updateMenu.isError && <p className="text-sm text-destructive-text">{updateMenu.error.message}</p>}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={updateMenu.isPending || !name.trim() || !isOnline}>
              {updateMenu.isPending ? "Saving…" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
