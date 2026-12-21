import { createAdminClient } from "@/lib/supabase/admin";
import { tagColor } from "@/lib/tags/colors";

export const TAGS_PAGE_SIZE = 20;

export type TagSortColumn = "name" | "entries" | "added";
export type SortDir = "asc" | "desc";
export type TagSort = { column: TagSortColumn; dir: SortDir };

const SORT_COLUMNS: TagSortColumn[] = ["name", "entries", "added"];
export const DEFAULT_TAG_SORTS: TagSort[] = [{ column: "name", dir: "asc" }];

export function parseTagSorts(param?: string): TagSort[] {
  const sorts: TagSort[] = [];
  for (const part of param?.split(",") ?? []) {
    const [column, dir] = part.split(":");
    if (
      SORT_COLUMNS.includes(column as TagSortColumn) &&
      (dir === "asc" || dir === "desc") &&
      !sorts.some((s) => s.column === column)
    ) {
      sorts.push({ column: column as TagSortColumn, dir });
    }
  }
  return sorts.length > 0 ? sorts : DEFAULT_TAG_SORTS;
}

export function formatTagSorts(sorts: TagSort[]) {
  return sorts.map((s) => `${s.column}:${s.dir}`).join(",");
}

export type TagRow = {
  id: number;
  name: string;
  slug: string;
  color: string;
  createdAt: string;
  entryCount: number;
};

export type TagFilters = {
  q?: string;
  usage?: "used" | "unused";
  entriesMin?: number;
  entriesMax?: number;
  after?: string;
  before?: string;
};

function compare(a: TagRow, b: TagRow, column: TagSortColumn) {
  if (column === "entries") return a.entryCount - b.entryCount;
  if (column === "added") return a.createdAt.localeCompare(b.createdAt);
  return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
}

export async function listTagRows({
  filters,
  page,
  sorts,
}: {
  filters: TagFilters;
  page: number;
  sorts: TagSort[];
}): Promise<{ rows: TagRow[]; total: number; maxEntries: number; colors: string[] }> {
  const { data, error } = await createAdminClient()
    .from("tags")
    .select("*, article_tags(count)");
  if (error) throw error;

  type Row = {
    id: number;
    name: string;
    name_slug: string;
    // Missing until the tag colors migration has been run.
    color?: string | null;
    created_at: string;
    article_tags: { count: number }[];
  };

  const all = (data as unknown as Row[]).map((r) => ({
    id: r.id,
    name: r.name,
    slug: r.name_slug,
    color: tagColor(r),
    createdAt: r.created_at,
    entryCount: r.article_tags[0]?.count ?? 0,
  }));

  const search = filters.q?.trim().toLowerCase();
  const day = (iso: string) => iso.slice(0, 10);
  const rows = all
    .filter(
      (t) =>
        (!search || t.name.toLowerCase().includes(search) || t.slug.includes(search)) &&
        (filters.usage !== "used" || t.entryCount > 0) &&
        (filters.usage !== "unused" || t.entryCount === 0) &&
        (filters.entriesMin === undefined || t.entryCount >= filters.entriesMin) &&
        (filters.entriesMax === undefined || t.entryCount <= filters.entriesMax) &&
        (!filters.after || day(t.createdAt) >= filters.after) &&
        (!filters.before || day(t.createdAt) <= filters.before),
    )
    .sort((a, b) => {
      for (const sort of sorts) {
        const result = compare(a, b, sort.column);
        if (result !== 0) return sort.dir === "asc" ? result : -result;
      }
      return b.id - a.id;
    });

  const from = (page - 1) * TAGS_PAGE_SIZE;
  return {
    total: rows.length,
    rows: rows.slice(from, from + TAGS_PAGE_SIZE),
    maxEntries: Math.max(0, ...all.map((t) => t.entryCount)),
    colors: [...new Set(all.map((t) => t.color))],
  };
}
