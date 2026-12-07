"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteCompany } from "@/app/admin/companies/actions";

export function DeleteCompanyButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    const result = await deleteCompany(id);
    if (!result.ok) {
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      toast.error(result.message ?? "Could not delete company.");
      setDeleting(false);
      setConfirming(false);
      return;
    }
    toast.success(`Deleted ${name}`);
    router.refresh();
  }

  if (!confirming) {
    return (
      <Button
        size="icon-sm"
        variant="outline"
        aria-label={`Delete ${name}`}
        title="Delete"
        className="text-[#B92E36] hover:text-[#B92E36]"
        onClick={() => setConfirming(true)}
      >
        <Trash2 />
      </Button>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <span className="text-xs text-muted-foreground">Delete?</span>
      <span className="flex gap-2">
        <Button
          size="sm"
          className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? "Deleting..." : "Yes, delete"}
        </Button>
        <Button size="sm" variant="outline" disabled={deleting} onClick={() => setConfirming(false)}>
          Cancel
        </Button>
      </span>
    </span>
  );
}
