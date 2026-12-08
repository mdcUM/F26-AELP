import { createClient } from "@/lib/supabase/server";
import type { CompanyCardData } from "@/lib/mock-data";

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