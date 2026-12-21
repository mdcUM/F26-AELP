import Link from "next/link";
import { Pencil } from "lucide-react";
import { ClickableRow } from "@/components/admin/clickable-row";
import { buttonVariants } from "@/components/ui/button";
import { DeleteEntryButton } from "@/components/admin/entries/delete-entry-button";
import { SelectPageCheckbox, SelectRowCheckbox } from "@/components/admin/selection";
import { StatusBadge } from "@/components/admin/entries/status-badge";
import { entriesHref, type EntriesParams } from "@/components/admin/entries/entries-href";
import {
  formatSorts,
  type EntryListRow,
  type EntrySort,
  type EntrySortColumn,
  type SortDir,
} from "@/lib/entries/queries";
import { tagStyle } from "@/lib/tags/colors";

function formatDate(date: string | null) {
  if (!date) return null;
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

type Props = {
  entries: EntryListRow[];
  filtered: boolean;
  sorts: EntrySort[];
  params: EntriesParams;
  canDelete: boolean;
};

export function EntriesTable({ entries, filtered, sorts, params, canDelete }: Props) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="font-medium">
          {filtered ? "No entries match these filters" : "No entries yet"}
        </p>
        <p className="text-sm text-muted-foreground">
          {filtered ? (
            <>
              Try a different search, or{" "}
              <Link href="/admin/entries" className="underline underline-offset-4">
                clear all filters
              </Link>
              .
            </>
          ) : (
            <>
              <Link href="/admin/entries/new" className="underline underline-offset-4">
                Add the first entry
              </Link>{" "}
              to get started.
            </>
          )}
        </p>
      </div>
    );
  }

  const header = { sorts, params };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/40 text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          <tr>
            {canDelete && (
              <th className="w-px py-3 pl-4">
                <SelectPageCheckbox />
              </th>
            )}
            <SortHeader {...header} column="headline" label="Headline" />
            <SortHeader {...header} column="company" label="Company" />
            <th className="px-4 py-3 font-medium">Tags</th>
            <SortHeader {...header} column="date" label="Date" />
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => {
            const date = formatDate(e.date);
            return (
              <ClickableRow key={e.id} href={`/admin/entries/${e.id}`}>
                {canDelete && (
                  <td data-row-control className="w-px cursor-default py-4 pl-4">
                    <SelectRowCheckbox id={e.id} label={e.headline} />
                  </td>
                )}
                <td className="max-w-md px-4 py-4">
                  <Link
                    href={`/admin/entries/${e.id}`}
                    className="font-medium hover:underline"
                  >
                    <span className="line-clamp-2">{e.headline}</span>
                  </Link>
                </td>
                <td className="px-4 py-4">
                  {e.company ?? <span className="text-muted-foreground">—</span>}
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {e.tags.length === 0 && <span className="text-muted-foreground">—</span>}
                    {e.tags.map((t) => (
                      <span
                        key={t.id}
                        style={tagStyle(t)}
                        className="px-2 py-1 text-xs font-medium whitespace-nowrap"
                      >
                        {t.name}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {date ?? <span className="text-muted-foreground">—</span>}
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={e.status} />
                </td>
                <td className="px-4 py-4 text-right">
                  <div data-row-control className="flex cursor-default items-center justify-end gap-2">
                    <Link
                      href={`/admin/entries/${e.id}`}
                      aria-label={`Edit ${e.headline}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      <Pencil />
                      Edit
                    </Link>
                    {canDelete && <DeleteEntryButton id={e.id} headline={e.headline} />}
                  </div>
                </td>
              </ClickableRow>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function nextSorts(sorts: EntrySort[], column: EntrySortColumn, explicit: boolean) {
  const defaultDir: SortDir = column === "date" ? "desc" : "asc";
  const current = sorts.find((s) => s.column === column);

  if (!current) {
    return explicit ? [...sorts, { column, dir: defaultDir }] : [{ column, dir: defaultDir }];
  }
  if (current.dir === defaultDir) {
    return sorts.map((s) =>
      s.column === column ? { column, dir: defaultDir === "asc" ? "desc" : "asc" } : s,
    ) as EntrySort[];
  }
  return sorts.filter((s) => s.column !== column);
}

function SortHeader({
  column,
  label,
  sorts,
  params,
}: {
  column: EntrySortColumn;
  label: string;
  sorts: EntrySort[];
  params: EntriesParams;
}) {
  const active = sorts.find((s) => s.column === column);
  const next = nextSorts(sorts, column, Boolean(params.sort));

  return (
    <th
      className="px-4 py-3 font-medium"
      aria-sort={active ? (active.dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <Link
        href={entriesHref(params, {
          sort: next.length > 0 ? formatSorts(next) : undefined,
          page: undefined,
        })}
        scroll={false}
        className={`inline-flex items-center gap-1 hover:text-foreground ${active ? "text-foreground" : ""}`}
      >
        {label}
        <SortIcon dir={active?.dir} />
      </Link>
    </th>
  );
}

function SortIcon({ dir }: { dir?: SortDir }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <g className={dir === "asc" ? "text-foreground" : "opacity-30"}>
        <path d="m3 8 4-4 4 4" />
        <path d="M7 4v16" />
      </g>
      <g className={dir === "desc" ? "text-foreground" : "opacity-30"}>
        <path d="m21 16-4 4-4-4" />
        <path d="M17 20V4" />
      </g>
    </svg>
  );
}
