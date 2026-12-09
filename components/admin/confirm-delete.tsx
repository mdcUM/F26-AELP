"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/** A delete button that asks before doing anything. */
export function ConfirmDelete({
  label = "Delete",
  title,
  description,
  confirmLabel,
  disabled,
  canConfirm = true,
  onDelete,
  className = "",
}: {
  label?: string;
  title: string;
  description: string;
  confirmLabel: string;
  /** True while the delete is running. */
  disabled?: boolean;
  /** False when the dialog only explains why nothing can be deleted. */
  canConfirm?: boolean;
  onDelete: () => Promise<unknown>;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={`text-[#B92E36] hover:text-[#B92E36] ${className}`}
      >
        <Trash2 />
        {label}
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent className="rounded-none [&_*]:rounded-none">
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={disabled}>{canConfirm ? "Cancel" : "Close"}</AlertDialogCancel>
            {canConfirm && (
              <Button
                type="button"
                disabled={disabled}
                onClick={async () => {
                  await onDelete();
                  setOpen(false);
                }}
                className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
              >
                {disabled ? "Deleting..." : confirmLabel}
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
