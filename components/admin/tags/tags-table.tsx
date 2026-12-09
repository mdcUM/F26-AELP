import Link from "next/link";
import { TagRow } from "@/components/admin/tags/tag-row";
import { tagsHref, type TagsParams } from "@/components/admin/tags/tags-href";
import {
  formatTagSorts,
  type SortDir,
  type TagRow as Tag,
  type TagSort,
  type TagSortColumn,
} from "@/lib/tags/queries";

type Props = {
  tags: Tag[];
  /** Every color any tag has, for the color picker. */
  usedColors: string[];
  filtered: boolean;
  sorts: TagSort[];
  params: TagsParams;
};

export function TagsTable({ tags, usedColors, filtered, sorts, params }: Props) {
  if (tags.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="font-medium">{filtered ? "No tags match these filters" : "No tags yet"}</p>
        <p className="text-sm text-muted-foreground">
          {filtered ? (
            <>
              Try different filters, or{" "}
              <Link href="/admin/tags" className="underline underline-offset-4">
                clear them
              </Link>
              .
            </>
          ) : (
            "Use the New tag button to add the first one."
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
            <SortHeader {...header} column="name" label="Tag" />
            <th className="px-4 py-3 font-medium">Slug</th>
            <SortHeader {...header} column="entries" label="Entries" />
            <SortHeader {...header} column="added" label="Added" />
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tags.map((tag) => (
            <TagRow key={`${tag.id}-${tag.name}-${tag.color}`} tag={tag} usedColors={usedColors} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function nextSorts(sorts: TagSort[], column: TagSortColumn, explicit: boolean) {
  const defaultDir: SortDir = column === "name" ? "asc" : "desc";
  const current = sorts.find((s) => s.column === column);

  if (!current) {
    return explicit ? [...sorts, { column, dir: defaultDir }] : [{ column, dir: defaultDir }];
  }
  if (current.dir === defaultDir) {
    return sorts.map((s) =>
      s.column === column ? { column, dir: defaultDir === "asc" ? "desc" : "asc" } : s,
    ) as TagSort[];
  }
  return sorts.filter((s) => s.column !== column);
}

function SortHeader({
  column,
  label,
  sorts,
  params,
}: {
  column: TagSortColumn;
  label: string;
  sorts: TagSort[];
  params: TagsParams;
}) {
  const active = sorts.find((s) => s.column === column);
  const next = nextSorts(sorts, column, Boolean(params.sort));

  return (
    <th
      className="px-4 py-3 font-medium"
      aria-sort={active ? (active.dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <Link
        href={tagsHref(params, {
          sort: next.length > 0 ? formatTagSorts(next) : undefined,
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
