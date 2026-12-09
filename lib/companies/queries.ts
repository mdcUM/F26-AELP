import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CompanyCardData } from "@/lib/mock-data";
import { PROFILE_FIELD_LABELS, type ProfileField } from "@/lib/companies/profile-fields";

export const COMPANIES_PAGE_SIZE = 20;

export type CompanySortColumn = "name" | "added";
export type SortDir = "asc" | "desc";
export type CompanySort = { column: CompanySortColumn; dir: SortDir };

const SORT_COLUMNS: CompanySortColumn[] = ["name", "added"];
export const DEFAULT_COMPANY_SORTS: CompanySort[] = [{ column: "name", dir: "asc" }];

export function parseCompanySorts(param?: string): CompanySort[] {
  const sorts: CompanySort[] = [];
  for (const part of param?.split(",") ?? []) {
    const [column, dir] = part.split(":");
    if (
      SORT_COLUMNS.includes(column as CompanySortColumn) &&
      (dir === "asc" || dir === "desc") &&
      !sorts.some((s) => s.column === column)
    ) {
      sorts.push({ column: column as CompanySortColumn, dir });
    }
  }
  return sorts.length > 0 ? sorts : DEFAULT_COMPANY_SORTS;
}

export function formatCompanySorts(sorts: CompanySort[]) {
  return sorts.map((s) => `${s.column}:${s.dir}`).join(",");
}


export type CompanyListRow = {
  id: number;
  name: string;
  summary: string | null;
  createdAt: string;
  articleCount: number;
  missing: ProfileField[];
};

export type CompanyFilters = {
  q?: string;
  after?: string;
  before?: string;
  articlesMin?: number;
  articlesMax?: number;
  profile?: "complete" | "incomplete";
};

function nextDay(isoDate: string) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString();
}

export async function listCompanies({
  filters,
  page,
  sorts,
}: {
  filters: CompanyFilters;
  page: number;
  sorts: CompanySort[];
}): Promise<{ rows: CompanyListRow[]; total: number }> {
  const supabase = createAdminClient();

  let query = supabase
    .from("companies")
    .select("id, name, summary, aelp_publications, created_at, articles(count)");

  const search = filters.q?.trim();
  if (search) query = query.ilike("name", `%${search}%`);
  if (filters.after) query = query.gte("created_at", `${filters.after}T00:00:00Z`);
  if (filters.before) query = query.lt("created_at", nextDay(filters.before));

  const sortColumns = { name: "name", added: "created_at" };
  for (const sort of sorts) {
    query = query.order(sortColumns[sort.column], {
      ascending: sort.dir === "asc",
      nullsFirst: false,
    });
  }

  const { data, error } = await query.order("id", { ascending: false });
  if (error) throw error;

  type Row = {
    id: number;
    name: string | null;
    summary: string | null;
    aelp_publications: string | null;
    created_at: string;
    articles: { count: number }[];
  };

  const fields = Object.keys(PROFILE_FIELD_LABELS) as ProfileField[];
  const rows = (data as unknown as Row[])
    .map((r) => ({
      id: r.id,
      name: r.name || "(unnamed)",
      summary: r.summary,
      createdAt: r.created_at,
      articleCount: r.articles[0]?.count ?? 0,
      missing: fields.filter((field) => !r[field]?.trim()),
    }))
    .filter(
      (r) =>
        (filters.articlesMin === undefined || r.articleCount >= filters.articlesMin) &&
        (filters.articlesMax === undefined || r.articleCount <= filters.articlesMax) &&
        (filters.profile !== "complete" || r.missing.length === 0) &&
        (filters.profile !== "incomplete" || r.missing.length > 0),
    );

  const from = (page - 1) * COMPANIES_PAGE_SIZE;
  return { total: rows.length, rows: rows.slice(from, from + COMPANIES_PAGE_SIZE) };
}

export async function getMaxArticleCount() {
  const supabase = createAdminClient();
  const { data, error } = await supabase.from("companies").select("articles(count)");
  if (error) throw error;
  const counts = (data as unknown as { articles: { count: number }[] }[]).map(
    (r) => r.articles[0]?.count ?? 0,
  );
  return Math.max(0, ...counts);
}

export async function getCompanyCards(): Promise<CompanyCardData[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("companies")
    .select(`
      name, id,
      articles ( headline, date, status, article_tags ( tags ( name ) ) )
    `)
    .order("name");

  if (error) throw new Error(error.message);

  return data.map((c) => {
    const published = c.articles.filter((a) => a.status === "published");

    const latest = [...published].sort((a, b) =>
      String(b.date).localeCompare(String(a.date)),
    )[0];

    // Count how often each tag appears, then keep the top 3.
    const tagCounts = new Map<string, number>();
    for (const a of published) {
      for (const at of a.article_tags) {
        const tag = Array.isArray(at.tags) ? at.tags[0] : at.tags;
        const name = tag?.name;
        if (name) tagCounts.set(name, (tagCounts.get(name) ?? 0) + 1);
      }
    }
    const tags = [...tagCounts]
      .sort((x, y) => y[1] - x[1])
      .slice(0, 3)
      .map(([name]) => name);

    return {
      name: c.name,
      slug: String(c.id),
      articles: published.length,
      tags, //top 3
      allTags: [...tagCounts.keys()], //filtering
      latest: latest?.headline ?? "No articles yet",
    };
  });
}

export async function getCompany(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("companies")
    .select(`
      id, name, summary, aelp_publications, ways_to_act,
      articles ( id, headline, summary, date, source_link, status, article_tags ( tags ( name ) ) )
    `)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data;
}
