import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { CompanyCardData } from "@/lib/mock-data";
import { readLinks } from "@/lib/companies/links";
import { missingFields, type ProfileField } from "@/lib/companies/profile-fields";
import type { Tag } from "@/lib/types";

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
}): Promise<{ rows: CompanyListRow[]; total: number; allIds: number[]; withArticles: number[] }> {
  const supabase = createAdminClient();

  let query = supabase
    .from("companies")
    .select("*, articles(count)");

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
    // Missing until the company links migration has been run.
    publication_links?: unknown;
    created_at: string;
    articles: { count: number }[];
  };

  const rows = (data as unknown as Row[])
    .map((r) => ({
      id: r.id,
      name: r.name || "(unnamed)",
      summary: r.summary,
      createdAt: r.created_at,
      articleCount: r.articles[0]?.count ?? 0,
      missing: missingFields({
        summary: r.summary,
        publication_links: readLinks(r.publication_links),
      }),
    }))
    .filter(
      (r) =>
        (filters.articlesMin === undefined || r.articleCount >= filters.articlesMin) &&
        (filters.articlesMax === undefined || r.articleCount <= filters.articlesMax) &&
        (filters.profile !== "complete" || r.missing.length === 0) &&
        (filters.profile !== "incomplete" || r.missing.length > 0),
    );

  const from = (page - 1) * COMPANIES_PAGE_SIZE;
  return {
    total: rows.length,
    rows: rows.slice(from, from + COMPANIES_PAGE_SIZE),
    allIds: rows.map((r) => r.id),
    withArticles: rows.filter((r) => r.articleCount > 0).map((r) => r.id),
  };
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
      *,
      articles ( headline, date, status, article_tags ( tags ( * ) ) )
    `)
    .order("name");

  if (error) throw new Error(error.message);

  type Row = {
    id: number;
    name: string;
    // Missing until the company profile migration has been run.
    industry?: string | null;
    articles: {
      headline: string | null;
      date: string | null;
      status: string | null;
      article_tags: { tags: Tag | null }[];
    }[];
  };

  return (data as unknown as Row[]).map((c) => {
    const published = c.articles.filter((a) => a.status === "published");

    const latest = [...published].sort((a, b) =>
      String(b.date).localeCompare(String(a.date)),
    )[0];

    // Count how often each tag appears, then keep the top 3.
    const tagCounts = new Map<number, { tag: Tag; count: number }>();
    for (const { tags: tag } of published.flatMap((a) => a.article_tags)) {
      if (!tag) continue;
      const count = (tagCounts.get(tag.id)?.count ?? 0) + 1;
      tagCounts.set(tag.id, { tag: { id: tag.id, name: tag.name, color: tag.color }, count });
    }
    const tags = [...tagCounts.values()]
      .sort((x, y) => y.count - x.count)
      .slice(0, 3)
      .map(({ tag }) => tag);

    return {
      name: c.name,
      slug: String(c.id),
      articles: published.length,
      tags, //top 3
      allTags: [...tagCounts.values()].map(({ tag }) => tag.name), //filtering
      latest: latest?.headline ?? "No articles yet",
      latestDate: latest?.date ?? null,
      industry: c.industry ?? null,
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
