import { createClient } from "@/lib/supabase/server";
import type { CompanyOption, EntryRecord, EntryStatus, Tag } from "@/lib/types";

export async function getEntry(id: number): Promise<EntryRecord | null> {
  if (!Number.isInteger(id)) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select(
      "id, headline, summary, source_link, date, company_id, is_pinned, status, article_tags(tag_id)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    headline: data.headline ?? "",
    summary: data.summary ?? "",
    source_link: data.source_link ?? "",
    date: data.date ?? "",
    company_id: data.company_id,
    is_pinned: data.is_pinned ?? false,
    status: data.status ?? "draft",
    tag_ids: data.article_tags.map((t: { tag_id: number }) => t.tag_id),
  };
}

export async function listCompanyOptions(): Promise<CompanyOption[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("companies").select("id, name").order("name");
  if (error) throw error;
  return data;
}

export async function listTags(): Promise<Tag[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("tags").select("id, name").order("name");
  if (error) throw error;
  return data;
}

export const ENTRIES_PAGE_SIZE = 20;

export type EntrySortColumn = "date" | "headline" | "company";
export type SortDir = "asc" | "desc";
export type EntrySort = { column: EntrySortColumn; dir: SortDir };

const SORT_COLUMNS: EntrySortColumn[] = ["date", "headline", "company"];
export const DEFAULT_SORTS: EntrySort[] = [{ column: "date", dir: "desc" }];

export function parseSorts(param?: string): EntrySort[] {
  const sorts: EntrySort[] = [];
  for (const part of param?.split(",") ?? []) {
    const [column, dir] = part.split(":");
    if (
      SORT_COLUMNS.includes(column as EntrySortColumn) &&
      (dir === "asc" || dir === "desc") &&
      !sorts.some((s) => s.column === column)
    ) {
      sorts.push({ column: column as EntrySortColumn, dir });
    }
  }
  return sorts.length > 0 ? sorts : DEFAULT_SORTS;
}

export function formatSorts(sorts: EntrySort[]) {
  return sorts.map((s) => `${s.column}:${s.dir}`).join(",");
}

export type EntryListFilters = {
  q?: string;
  status?: string;
  company?: string;
  tag?: string;
  page?: number;
  sorts?: EntrySort[];
};

export type EntryListRow = {
  id: number;
  headline: string;
  date: string | null;
  status: EntryStatus;
  company: string | null;
  tags: Tag[];
};

// One page of entries for the admin table, newest first, plus the total match count.
export async function listEntries(
  filters: EntryListFilters,
): Promise<{ rows: EntryListRow[]; total: number }> {
  const supabase = await createClient();
  const page = Math.max(1, filters.page ?? 1);
  const from = (page - 1) * ENTRIES_PAGE_SIZE;

  let query = supabase
    .from("articles")
    .select("id, headline, date, status, companies(name), article_tags(tags(id, name))", {
      count: "exact",
    });

  const q = filters.q?.trim();
  if (q) query = query.ilike("headline", `%${q}%`);

  // Rows saved before status existed have no value; they count as drafts.
  if (filters.status === "draft") query = query.or("status.eq.draft,status.is.null");
  else if (filters.status) query = query.eq("status", filters.status);

  if (filters.company) query = query.eq("company_id", Number(filters.company));

  if (filters.tag) {
    const { data: tagged, error } = await supabase
      .from("article_tags")
      .select("article_id")
      .eq("tag_id", Number(filters.tag));
    if (error) throw error;
    if (tagged.length === 0) return { rows: [], total: 0 };
    query = query.in("id", tagged.map((t) => t.article_id));
  }

  // Headline and company sorts win; date only breaks ties between them.
  const sorts = filters.sorts ?? DEFAULT_SORTS;
  const ordered = [
    ...sorts.filter((s) => s.column !== "date"),
    sorts.find((s) => s.column === "date") ?? DEFAULT_SORTS[0],
  ];
  const sortColumns = { date: "date", headline: "headline", company: "companies(name)" };
  for (const sort of ordered) {
    query = query.order(sortColumns[sort.column], {
      ascending: sort.dir === "asc",
      nullsFirst: false,
    });
  }

  const { data, error, count } = await query
    .order("id", { ascending: false })
    .range(from, from + ENTRIES_PAGE_SIZE - 1);

  // Asking for a page past the end is not an error: there is just nothing on it.
  if (error?.code === "PGRST103") return { rows: [], total: count ?? 0 };
  if (error) throw error;

  type Row = {
    id: number;
    headline: string | null;
    date: string | null;
    status: EntryStatus | null;
    companies: { name: string | null } | null;
    article_tags: { tags: Tag | null }[];
  };

  return {
    total: count ?? 0,
    rows: (data as unknown as Row[]).map((r) => ({
      id: r.id,
      headline: r.headline || "(untitled)",
      date: r.date,
      status: r.status ?? "draft",
      company: r.companies?.name ?? null,
      tags: r.article_tags.flatMap((t) => (t.tags ? [t.tags] : [])),
    })),
  };
}
