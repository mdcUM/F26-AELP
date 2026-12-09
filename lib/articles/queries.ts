import { createClient } from "@/lib/supabase/server";
import type { Tag } from "@/lib/types";

export type PublicArticle = {
  id: number;
  headline: string;
  summary: string;
  source_link: string;
  date: string | null;
  company: { id: number; name: string } | null;
  tags: Tag[];
};

// All published articles for the public feed, newest first.
export async function listPublishedArticles(): Promise<PublicArticle[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("articles")
    .select("id, headline, summary, source_link, date, companies(id, name), article_tags(tags(id, name))")
    .eq("status", "published")
    .order("date", { ascending: false, nullsFirst: false })
    .order("id", { ascending: false });

  if (error) throw error;

  type Row = {
    id: number;
    headline: string | null;
    summary: string | null;
    source_link: string | null;
    date: string | null;
    companies: { id: number; name: string | null } | null;
    article_tags: { tags: Tag | null }[];
  };

  return (data as unknown as Row[]).map((r) => ({
    id: r.id,
    headline: r.headline || "(untitled)",
    summary: r.summary ?? "",
    source_link: r.source_link ?? "",
    date: r.date,
    company: r.companies ? { id: r.companies.id, name: r.companies.name ?? "" } : null,
    tags: r.article_tags.flatMap((t) => (t.tags ? [t.tags] : [])),
  }));
}