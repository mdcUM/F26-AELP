"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteSubmissions, moveSubmissions, undoMove } from "@/components/admin/review/actions";
import { reviewHref, statusLabel, type ReviewStatus, type ReviewTab } from "@/lib/review/statuses";

export function countReports(count: number) {
  return `${count} ${count === 1 ? "report" : "reports"}`;
}

/** Moving and deleting, shared by the list's bulk actions and the open report. */
export function useReviewActions({
  tab,
  page,
  openId,
}: {
  tab: ReviewTab;
  page: number;
  openId?: number;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  // The open report leaves this tab when it is moved or deleted, so close it.
  function closeIfGone(ids: number[], goneFromTab: boolean) {
    if (openId !== undefined && goneFromTab && ids.includes(openId)) {
      router.push(reviewHref({ tab, page }), { scroll: false });
    }
  }

  async function run<T extends { ok: true }>(
    action: () => Promise<T | { ok: false; message: string }>,
  ) {
    setBusy(true);
    try {
      const result = await action();
      if (result.ok) return result;
      toast.error(result.message);
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setBusy(false);
    }
    return null;
  }

  async function move(ids: number[], status: ReviewStatus) {
    const result = await run(() => moveSubmissions(ids, status));
    if (!result) return false;
    closeIfGone(ids, tab !== "all");
    toast(`${countReports(result.previous.length)} moved to ${statusLabel(status)}`, {
      action: {
        label: "Undo",
        onClick: async () => {
          if (await run(() => undoMove(result.previous))) toast("Move undone");
        },
      },
    });
    return true;
  }

  async function remove(ids: number[]) {
    const result = await run(() => deleteSubmissions(ids));
    if (!result) return false;
    closeIfGone(ids, true);
    toast(`${countReports(result.count)} deleted`);
    return true;
  }

  return { busy, move, remove };
}
