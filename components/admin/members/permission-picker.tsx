"use client";

import { Checkbox } from "@/components/ui/checkbox";
import {
  PERMISSION_GROUPS,
  viewPermission,
  type Page,
  type Permission,
} from "@/lib/admin/permissions";

export function PermissionPicker({
  value,
  onChange,
  idPrefix,
}: {
  value: Permission[];
  onChange: (value: Permission[]) => void;
  idPrefix: string;
}) {
  function toggle(page: Page, permission: Permission, on: boolean) {
    const view = viewPermission(page);
    let next = new Set(value);
    if (on) {
      next.add(permission);
      next.add(view);
    } else if (permission === view) {
      next = new Set(value.filter((p) => !p.startsWith(`${page}.`)));
    } else {
      next.delete(permission);
    }
    onChange([...next]);
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {PERMISSION_GROUPS.map((group) => {
        const count = group.permissions.filter((p) => value.includes(p.key)).length;
        return (
          <fieldset key={group.page} className="rounded-lg border p-4">
            <legend className="sr-only">{group.label}</legend>
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium">{group.label}</span>
              <span className="text-xs text-muted-foreground">
                {count === 0 ? "No access" : count === group.permissions.length ? "Full access" : `${count} of ${group.permissions.length}`}
              </span>
            </div>
            <div className="flex flex-col gap-2.5">
              {group.permissions.map((permission) => {
                const id = `${idPrefix}-${permission.key}`;
                return (
                  <label key={permission.key} htmlFor={id} className="flex items-center gap-2.5 text-sm">
                    <Checkbox
                      id={id}
                      checked={value.includes(permission.key)}
                      onCheckedChange={(checked) => toggle(group.page, permission.key, checked === true)}
                    />
                    {permission.label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
