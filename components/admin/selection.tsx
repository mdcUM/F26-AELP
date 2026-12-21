"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Checkbox } from "@/components/ui/checkbox";

// Radix reports the state as data-state. A partly selected page shows a dash instead of a tick.
export const checkboxClass =
  "size-[18px] rounded-none border-foreground/40 data-[state=checked]:border-[#141A2E] data-[state=checked]:bg-[#141A2E] data-[state=checked]:text-white dark:data-[state=checked]:border-white/60 dark:data-[state=checked]:bg-[#141A2E] data-[state=indeterminate]:before:absolute data-[state=indeterminate]:before:h-0.5 data-[state=indeterminate]:before:w-2.5 data-[state=indeterminate]:before:bg-foreground data-[state=indeterminate]:[&_svg]:hidden";

type SelectionContext = {
  pageIds: number[];
  picked: ReadonlySet<number>;
  toggle: (ids: number[], on: boolean) => void;
  clear: () => void;
};

const Context = createContext<SelectionContext | null>(null);

function useSelection() {
  const value = useContext(Context);
  if (!value) throw new Error("Selection components must be inside <SelectableTable>");
  return value;
}

/** Wraps an admin table so its rows can be ticked and deleted together. */
export function SelectableTable({
  pageIds,
  allIds,
  keptIds = [],
  keptReason,
  one,
  many,
  onDelete,
  children,
}: {
  pageIds: number[];
  /** Every matching row, not just this page, for "select all". */
  allIds: number[];
  /** Rows that can be ticked but can't be deleted yet, and why. */
  keptIds?: number[];
  keptReason?: string;
  one: string;
  many: string;
  onDelete: (ids: number[]) => Promise<{ ok: true; count: number } | { ok: false; message: string }>;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set());
  const [busy, setBusy] = useState(false);

  // Rows that were deleted or filtered out since they were ticked no longer count.
  const selected = allIds.filter((id) => picked.has(id));
  const deletable = selected.filter((id) => !keptIds.includes(id));
  const keptCount = selected.length - deletable.length;
  const counted = (n: number) => `${n} ${n === 1 ? one : many}`;

  function toggle(ids: number[], on: boolean) {
    setPicked((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }
  const clear = () => setPicked(new Set());

  async function handleDelete() {
    setBusy(true);
    try {
      const result = await onDelete(deletable);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(`${counted(result.count)} deleted`);
      clear();
      router.refresh();
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Context.Provider value={{ pageIds, picked, toggle, clear }}>
      {selected.length > 0 && (
        <div className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b bg-muted/40 px-4 py-2.5">
          <span aria-live="polite" className="text-sm font-medium">
            {selected.length} selected
          </span>
          <ConfirmDelete
            title={
              deletable.length > 0 ? `Delete ${counted(deletable.length)}?` : "Nothing to delete"
            }
            description={[
              deletable.length > 0 &&
                `${deletable.length === 1 ? "It" : "They"} will be gone for good. This can't be undone.`,
              keptCount > 0 && `${counted(keptCount)} will be kept. ${keptReason ?? ""}`,
            ]
              .filter(Boolean)
              .join(" ")}
            confirmLabel={`Delete ${counted(deletable.length)}`}
            canConfirm={deletable.length > 0}
            disabled={busy}
            onDelete={handleDelete}
          />
          {selected.length < allIds.length && pageIds.every((id) => picked.has(id)) && (
            <button
              type="button"
              onClick={() => setPicked(new Set(allIds))}
              className="text-sm font-medium text-[#B92E36] hover:underline"
            >
              Select all {counted(allIds.length)}
            </button>
          )}
          <button
            type="button"
            onClick={clear}
            className="ml-auto text-sm text-muted-foreground hover:text-foreground"
          >
            Clear
          </button>
        </div>
      )}
      {children}
    </Context.Provider>
  );
}

export function SelectPageCheckbox() {
  const { pageIds, picked, toggle, clear } = useSelection();
  const count = pageIds.filter((id) => picked.has(id)).length;
  return (
    <Checkbox
      aria-label="Select everything on this page"
      checked={count === pageIds.length ? true : count > 0 ? "indeterminate" : false}
      // Unticking clears everything, including rows on other pages.
      onCheckedChange={(on) => (on === true ? toggle(pageIds, true) : clear())}
      className={checkboxClass}
    />
  );
}

export function SelectRowCheckbox({ id, label }: { id: number; label: string }) {
  const { picked, toggle } = useSelection();
  return (
    <Checkbox
      aria-label={`Select ${label}`}
      checked={picked.has(id)}
      onCheckedChange={(on) => toggle([id], on === true)}
      className={checkboxClass}
    />
  );
}
