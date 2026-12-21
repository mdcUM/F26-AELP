"use client";

import Link from "next/link";
import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteReports, MoveMenu } from "@/components/admin/review/review-controls";
import { useReviewActions } from "@/components/admin/review/use-review-actions";
import type { ReviewTab } from "@/lib/review/statuses";

/** What you can do with the open report. */
export function ReviewActionsBar({
  id,
  status,
  tab,
  page,
  canManage,
  canCreateEntry,
}: {
  id: number;
  status: string;
  tab: ReviewTab;
  page: number;
  canManage: boolean;
  canCreateEntry: boolean;
}) {
  const { busy, move, remove } = useReviewActions({ tab, page, openId: id });
  if (!canManage && !canCreateEntry) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 border-b bg-muted/40 px-6 py-3">
      {canCreateEntry && (
        <Button asChild size="sm" className="bg-[#B92E36] text-white hover:bg-[#A8262E]">
          <Link href={`/admin/entries/new?from=${id}`}>
            <FilePlus2 />
            Create entry
          </Link>
        </Button>
      )}
      {canManage && (
        <>
          {status !== "to-do" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => move([id], "to-do")}
            >
              Add to To Do
            </Button>
          )}
          <MoveMenu current={status} disabled={busy} onMove={(next) => move([id], next)} />
          <span className="ml-auto">
            <DeleteReports count={1} disabled={busy} onDelete={() => remove([id])} />
          </span>
        </>
      )}
    </div>
  );
}
