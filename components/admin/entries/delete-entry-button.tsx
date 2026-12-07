"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteEntry } from "@/app/admin/entries/actions";

type Props = {
  id: number;
  headline: string;
  /** Where to go after deleting. Leave out to stay on the page and refresh it. */
  redirectTo?: string;
  /** "row" is the compact table version; "panel" fills the editor sidebar. */
  variant?: "row" | "panel";
};

export function DeleteEntryButton({ id, headline, redirectTo, variant = "row" }: Props) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const panel = variant === "panel";

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteEntry(id);
    if (!result.ok) {
      toast.error(result.message);
      setDeleting(false);
      setConfirming(false);
      return;
    }
    toast.success(`Deleted "${headline}"`);
    if (redirectTo) router.push(redirectTo);
    router.refresh();
  }

  if (!confirming) {
    return (
      <Button
        size={panel ? "default" : "icon-sm"}
        variant="outline"
        aria-label={panel ? undefined : `Delete ${headline}`}
        title={panel ? undefined : "Delete"}
        className={
          panel
            ? "h-10 w-full border-[#B92E36]/40 text-[#B92E36] hover:bg-[#B92E36]/5 hover:text-[#B92E36]"
            : "text-[#B92E36] hover:text-[#B92E36]"
        }
        onClick={() => setConfirming(true)}
      >
        <Trash2 />
        {panel && "Delete entry"}
      </Button>
    );
  }

  return (
    <span
      className={
        panel
          ? "flex flex-col gap-2 border-l-[3px] border-[#B92E36] bg-muted/40 p-3"
          : "inline-flex items-center gap-2"
      }
    >
      <span className="text-xs text-muted-foreground">
        {panel ? "Delete this entry for good? This can't be undone." : "Delete?"}
      </span>
      <span className="flex gap-2">
        <Button
          size="sm"
          className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? "Deleting..." : "Yes, delete"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={deleting}
          onClick={() => setConfirming(false)}
        >
          Cancel
        </Button>
      </span>
    </span>
  );
}
