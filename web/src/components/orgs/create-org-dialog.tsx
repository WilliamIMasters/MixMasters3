"use client";

import { type FormEvent, useState } from "react";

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
import { useCreateOrg } from "@/hooks/use-create-org";
import { useOnlineStatus } from "@/hooks/use-online-status";

/**
 * Minimal org-creation form -- fills the gap flagged in
 * docs/orgs-ui-design.md §2.1 (header "Create Org" action) and §2.5
 * (empty-state CTA), neither of which the doc's own §5 Component Inventory
 * assigns a component to. Name required (1-200 chars, validated
 * server-side), description optional -- deliberately just these two
 * fields, matching the two sentences the design doc spends on this flow
 * rather than building anything further.
 */
export function CreateOrgDialog({ triggerLabel = "Create org" }: { triggerLabel?: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const createOrg = useCreateOrg();
  const isOnline = useOnlineStatus();

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setName("");
      setDescription("");
      createOrg.reset();
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    createOrg.mutate(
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
            <DialogTitle>Create org</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="create-org-name">Name</Label>
            <Input
              id="create-org-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={200}
              autoFocus
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="create-org-description">Description (optional)</Label>
            <Input
              id="create-org-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          {!isOnline && (
            <p className="text-sm text-muted-foreground">You&apos;re offline — connect to create this org.</p>
          )}
          {createOrg.isError && <p className="text-sm text-destructive-text">{createOrg.error.message}</p>}
          <DialogFooter>
            <DialogClose render={<Button type="button" variant="outline" />}>Cancel</DialogClose>
            <Button type="submit" disabled={createOrg.isPending || !name.trim() || !isOnline}>
              {createOrg.isPending ? "Creating…" : "Create org"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
