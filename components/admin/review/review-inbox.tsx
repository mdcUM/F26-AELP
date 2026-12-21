"use client";

import Link from "next/link";
import { useState } from "react";
import { FilePlus2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { checkboxClass } from "@/components/admin/selection";
import { Checkbox } from "@/components/ui/checkbox";
import { DeleteReports, MoveMenu } from "@/components/admin/review/review-controls";
import { ReviewPagination } from "@/components/admin/review/review-pagination";
import { countReports, useReviewActions } from "@/components/admin/review/use-review-actions";
import { reviewHref, statusLabel, type ReviewTab } from "@/lib/review/statuses";

export type ReviewRow = {
  id: number;
  title: string;
  content: string;
  status: string;
  submitted: string;
  details: string;
};

type Props = {
  tab: ReviewTab;
  page: number;
  totalPages: number;
  rows: ReviewRow[];
  /** Every report in this tab, not just this page, for "select all". */
  allIds: number[];
  openId?: number;
  canManage: boolean;
  canCreateEntry: boolean;
};

export function ReviewInbox({
  tab,
  page,
  totalPages,
  rows,
  allIds,
  openId,
  canManage,
  canCreateEntry,
}: Props) {
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set());
  const { busy, move, remove } = useReviewActions({ tab, page, openId });

  // Reports that were moved or deleted since they were picked no longer count.
  const selected = allIds.filter((id) => picked.has(id));
  const onPage = rows.filter((row) => picked.has(row.id)).length;
  const pageChecked = onPage === rows.length ? true : onPage > 0 ? "indeterminate" : false;
  const compact = openId !== undefined;
  const tabName = tab === "all" ? "the queue" : statusLabel(tab);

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

  async function finish(action: Promise<boolean>) {
    const done = await action;
    if (done) setPicked(new Set());
    return done;
  }

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Reports" className="border bg-card">
        {canManage && (
          <div className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b bg-muted/40 px-4 py-2.5">
            <Checkbox
              aria-label="Select every report on this page"
              checked={pageChecked}
              onCheckedChange={(on) =>
                // Unticking clears everything, including reports on other pages.
                on === true
                  ? toggle(
                      rows.map((row) => row.id),
                      true,
                    )
                  : setPicked(new Set())
              }
              className={checkboxClass}
            />
            {selected.length === 0 ? (
              <>
                <span className="text-sm text-muted-foreground">{countReports(allIds.length)}</span>
                {tab === "spam" && (
                  <span className="ml-auto">
                    <DeleteReports
                      count={allIds.length}
                      label="Delete all spam"
                      disabled={busy}
                      onDelete={() => finish(remove(allIds))}
                    />
                  </span>
                )}
              </>
            ) : (
              <>
                <span aria-live="polite" className="text-sm font-medium">
                  {selected.length} selected
                </span>
                <MoveMenu
                  current={tab}
                  disabled={busy}
                  onMove={(status) => finish(move(selected, status))}
                />
                <DeleteReports
                  count={selected.length}
                  disabled={busy}
                  onDelete={() => finish(remove(selected))}
                />
                {pageChecked === true && selected.length < allIds.length && (
                  <button
                    type="button"
                    onClick={() => setPicked(new Set(allIds))}
                    className="text-sm font-medium text-[#B92E36] hover:underline"
                  >
                    Select all {allIds.length} in {tabName}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setPicked(new Set())}
                  className="ml-auto text-sm text-muted-foreground hover:text-foreground"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        )}

        <ul>
          {rows.map((row) => {
            const open = row.id === openId;
            const checked = picked.has(row.id);
            return (
              <li
                key={row.id}
                className={`flex border-b border-l-[3px] last:border-b-0 ${
                  open
                    ? "border-l-[#B92E36] bg-muted"
                    : `border-l-transparent ${checked ? "bg-muted/70" : "hover:bg-muted/40"}`
                }`}
              >
                {canManage && (
                  <label
                    className={`flex cursor-pointer pr-1 pl-[13px] ${compact ? "items-start pt-3.5" : "items-center"}`}
                  >
                    <Checkbox
                      aria-label={`Select ${row.title}`}
                      checked={checked}
                      onCheckedChange={(on) => toggle([row.id], on === true)}
                      className={checkboxClass}
                    />
                  </label>
                )}
                <Link
                  href={reviewHref({ tab, page, id: row.id })}
                  scroll={false}
                  aria-current={open ? "true" : undefined}
                  className={`min-w-0 flex-1 px-3 py-3 ${
                    compact
                      ? "flex flex-col gap-0.5"
                      : "grid gap-x-6 gap-y-0.5 md:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)_minmax(0,1fr)_auto] md:items-center"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-sm font-medium">{row.title}</span>
                    {tab === "all" && (
                      <span className="shrink-0 bg-[#141A2E] px-1.5 text-[10px] font-medium tracking-wider text-white uppercase">
                        {statusLabel(row.status)}
                      </span>
                    )}
                  </span>
                  <span className="truncate text-sm text-muted-foreground">{row.content}</span>
                  {!compact && (
                    <span className="truncate text-xs text-muted-foreground">{row.details}</span>
                  )}
                  <span
                    className={`text-xs whitespace-nowrap text-muted-foreground ${compact ? "" : "md:min-w-24 md:text-right"}`}
                  >
                    {row.submitted}
                  </span>
                </Link>
                {tab === "to-do" && canCreateEntry && !compact && (
                  <span className="flex items-center pr-4">
                    <Button asChild variant="outline" size="sm">
                      <Link
                        href={`/admin/entries/new?from=${row.id}`}
                        aria-label={`Create an entry from ${row.title}`}
                      >
                        <FilePlus2 />
                        Create entry
                      </Link>
                    </Button>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <ReviewPagination tab={tab} page={page} totalPages={totalPages} />
    </div>
  );
}
