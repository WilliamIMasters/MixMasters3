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
import { useCreateMenu } from "@/hooks/use-create-menu";
import { useOnlineStatus } from "@/hooks/use-online-status";

/**
 * Menus tab's "Create Menu" action (orgs-ui-design.md §3.2 Menus Tab) --
 * role-gated `supervisor`+ via `RoleGate`, matching "Create / rename /
 * delete -- supervisor+" for collections. Entirely absent (not disabled)
 * for bartenders, the app's established role-gating convention.
 *
 * Rendered from two call sites in the Menus tab -- top-right of the tab
 * content (always visible to supervisor+) and inline in `MenuList`'s empty
 * state -- both using this exact component (only `triggerLabel` differs) so
 * the role-gating logic lives in exactly one place, per the design doc's
 * "empty state's inline Create Menu prompt" note.
 */
export function CreateMenuButton({
  orgId,
  triggerLabel = "Create menu",
}: {
  orgId: string;
  triggerLabel?: string;
}) {
  return (
    <RoleGate minRole="supervisor">
      <CreateMenuDialog orgId={orgId} triggerLabel={triggerLabel} />
    </RoleGate>
  );
}

function CreateMenuDialog({ orgId, triggerLabel }: { orgId: string; triggerLabel: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createMenu = useCreateMenu(orgId);
  const isOnline = useOnlineStatus();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setName("");
      setDescription("");
      createMenu.reset();
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    createMenu.mutate(
      { name: trimmedName, description: description.trim() || null },
      { onSuccess: () => handleOpenChange(false) }
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button type="button" />}>{triggerLabel}</DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>Create menu</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="create-menu-name">Name</Label>
            <Input
              id="create-menu-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={200}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="create-menu-description">Description (optional)</Label>
            <Input
              id="create-menu-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          {!isOnline && (
            <p className="text-sm text-muted-foreground">You&apos;re offline — connect to create this menu.</p>
          )}
          {createMenu.isError && <p className="text-sm text-destructive-text">{createMenu.error.message}</p>}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={createMenu.isPending || !name.trim() || !isOnline}>
              {createMenu.isPending ? "Creating…" : "Create menu"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
