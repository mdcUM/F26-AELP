import { createClient } from "@/lib/supabase/server";

export type PublicCompany = {
  id: number;
  name: string | null;
  summary: string | null;
  aelp_publications: string | null;
  ways_to_act: string | null;
};

export type PublicArticle = {
  id: number;
  headline: string | null;
  summary: string | null;
  source_link: string | null;
  date: string | null;
  is_pinned: boolean | null;
  tags: string[];
};

// Retrieve a company by its id
export async function getCompanyById(id: string): Promise<PublicCompany | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("companies")
    .select("*")
    .eq("id", id);

  return data?.[0] ? (data[0] as PublicCompany) : null;
}

// Published only, pinned first, then newest
export async function getArticlesForCompany(companyId: number): Promise<PublicArticle[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("articles")
    .select("id, headline, summary, source_link, date, is_pinned, article_tags(tags(name))")
    .eq("company_id", companyId)
    .eq("status", "published")
    .order("is_pinned", { ascending: false })
    .order("date", { ascending: false });

  return (data ?? []).map((a) => {
    const links = (a.article_tags ?? []) as unknown as { tags: { name: string } | null }[];
    return {
      id: a.id,
      headline: a.headline,
      summary: a.summary,
      source_link: a.source_link,
      date: a.date,
      is_pinned: a.is_pinned,
      tags: links.map((l) => l.tags?.name).filter((n): n is string => !!n),
    };
  });
}