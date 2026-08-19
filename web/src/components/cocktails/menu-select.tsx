"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOrgCollections } from "@/hooks/use-org-collections";

const UNSORTED_VALUE = "";

interface MenuSelectProps {
  orgId: string;
  /** `undefined` means "Unsorted" (no collection) -- mirrors the cocktail
   * form's `collectionId` field shape directly, no translation needed at
   * the call site. */
  value: string | undefined;
  onChange: (value: string | undefined) => void;
  "aria-label"?: string;
  disabled?: boolean;
}

/**
 * Menu (collection) picker scoped to a single org -- reused by both the
 * cocktail create form (paired with an org picker) and the edit form (org
 * fixed, only this changes). Always includes a leading "Unsorted" option
 * representing "no collection," the same name used for the Menus tab's
 * virtual "Unsorted" entry that surfaces cocktails landing here by default.
 */
export function MenuSelect({ orgId, value, onChange, disabled, ...rest }: MenuSelectProps) {
  const { menus } = useOrgCollections(orgId);

  const items = [
    { value: UNSORTED_VALUE, label: "Unsorted" },
    ...menus.map((menu) => ({ value: menu.id, label: menu.name })),
  ];

  return (
    <Select
      value={value ?? UNSORTED_VALUE}
      onValueChange={(next) => onChange(next === UNSORTED_VALUE ? undefined : (next as string))}
      items={items}
      disabled={disabled}
    >
      <SelectTrigger {...rest}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={UNSORTED_VALUE}>Unsorted</SelectItem>
        {menus.map((menu) => (
          <SelectItem key={menu.id} value={menu.id}>
            {menu.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
