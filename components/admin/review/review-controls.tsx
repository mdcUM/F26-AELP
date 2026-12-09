"use client";

import { ChevronDown } from "lucide-react";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { countReports } from "@/components/admin/review/use-review-actions";
import { REVIEW_STATUSES, type ReviewStatus } from "@/lib/review/statuses";

export function MoveMenu({
  current,
  disabled,
  onMove,
}: {
  /** The status to leave out, since the reports are already there. */
  current?: string;
  disabled?: boolean;
  onMove: (status: ReviewStatus) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" size="sm" disabled={disabled}>
          Move to
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-36 rounded-none [&_*]:rounded-none">
        {REVIEW_STATUSES.filter((s) => s.value !== current).map((s) => (
          <DropdownMenuItem key={s.value} onSelect={() => onMove(s.value)}>
            {s.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function DeleteReports({
  count,
  label = "Delete",
  disabled,
  onDelete,
}: {
  count: number;
  label?: string;
  disabled?: boolean;
  onDelete: () => Promise<boolean>;
}) {
  return (
    <ConfirmDelete
      label={label}
      title={`Delete ${countReports(count)}?`}
      description={`${count === 1 ? "It" : "They"} will be gone for good, including any notes. This can't be undone.`}
      confirmLabel={`Delete ${countReports(count)}`}
      disabled={disabled}
      onDelete={onDelete}
    />
  );
}
