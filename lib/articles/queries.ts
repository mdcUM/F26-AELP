import { readLinks, type CompanyLink } from "@/lib/companies/links";
import { createClient } from "@/lib/supabase/server";
import type { Tag } from "@/lib/types";

export type PublicArticle = {
  id: number;
  headline: string;
  summary: string;
  source_link: string;
  date: string | null;
  company: { id: number; name: string; industry: string | null } | null;
  tags: Tag[];
  isPinned: boolean;
  relatedLinks: CompanyLink[];
};

// Published articles, newest first: the whole public feed, or one company's when given its id.
export async function listPublishedArticles(companyId?: number): Promise<PublicArticle[]> {
  const supabase = await createClient();
  let query = supabase
    .from("articles")
    // Everything, because related_links is missing until its migration has been run.
    .select("*, companies(*), article_tags(tags(*))")
    .eq("status", "published");
  if (companyId !== undefined) query = query.eq("company_id", companyId);

  const { data, error } = await query
    .order("date", { ascending: false, nullsFirst: false })
    .order("id", { ascending: false });

  if (error) throw error;

  type Row = {
    id: number;
    headline: string | null;
    summary: string | null;
    source_link: string | null;
    date: string | null;
    is_pinned: boolean | null;
    related_links?: unknown;
    // industry is missing until the company profile migration has been run.
    companies: { id: number; name: string | null; industry?: string | null } | null;
    article_tags: { tags: Tag | null }[];
  };

  return (data as unknown as Row[]).map((r) => ({
    id: r.id,
    headline: r.headline || "(untitled)",
    summary: r.summary ?? "",
    source_link: r.source_link ?? "",
    date: r.date,
    company: r.companies
      ? {
          id: r.companies.id,
          name: r.companies.name ?? "",
          industry: r.companies.industry ?? null,
        }
      : null,
    tags: r.article_tags.flatMap(({ tags: t }) =>
      t ? [{ id: t.id, name: t.name, color: t.color }] : [],
    ),
    isPinned: r.is_pinned ?? false,
    relatedLinks: readLinks(r.related_links),
  }));
}