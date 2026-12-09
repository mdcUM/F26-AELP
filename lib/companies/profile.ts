import { createAdminClient } from "@/lib/supabase/admin";
import { readLinks, type CompanyLink } from "@/lib/companies/links";
import type { EntryStatus } from "@/lib/types";

export type CompanyEntry = {
  id: number;
  headline: string;
  date: string | null;
  status: EntryStatus;
  isPinned: boolean;
};

export type CompanyIssue = {
  id: number;
  name: string;
  color?: string | null;
  count: number;
  note: string;
};

export type CompanyProfile = {
  id: number;
  name: string;
  summary: string;
  publication_links: CompanyLink[];
  action_links: CompanyLink[];
  industry: string;
  headquarters: string;
  key_concerns: string;
  founded_year: string;
  antitrust_status: string;
  createdAt: string;
  entries: CompanyEntry[];
  issues: CompanyIssue[];
  notesEnabled: boolean;
};

type Row = {
  id: number;
  name: string | null;
  summary: string | null;
  // Missing until the company links migration has been run.
  publication_links?: unknown;
  action_links?: unknown;
  // Missing until the company profile migration has been run.
  industry?: string | null;
  headquarters?: string | null;
  key_concerns?: string | null;
  founded_year?: number | null;
  antitrust_status?: string | null;
  created_at: string;
  articles: {
    id: number;
    headline: string | null;
    date: string | null;
    status: EntryStatus | null;
    is_pinned: boolean | null;
    article_tags: { tags: { id: number; name: string; color?: string | null } | null }[];
  }[];
};

export async function getCompanyProfile(id: number): Promise<CompanyProfile | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("companies")
    .select(
      "*, articles(id, headline, date, status, is_pinned, article_tags(tags(*)))",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as Row;

  const { data: notes, error: notesError } = await supabase
    .from("company_issue_notes")
    .select("tag_id, note")
    .eq("company_id", id);
  const notesEnabled = !notesError;
  const noteByTag = new Map((notes ?? []).map((n) => [n.tag_id as number, n.note as string]));

  const entries = row.articles
    .map((a) => ({
      id: a.id,
      headline: a.headline || "(untitled)",
      date: a.date,
      status: a.status ?? "draft",
      isPinned: a.is_pinned ?? false,
    }))
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "") || b.id - a.id);

  const issues = new Map<number, CompanyIssue>();
  for (const article of row.articles) {
    for (const { tags: tag } of article.article_tags) {
      if (!tag) continue;
      const issue = issues.get(tag.id) ?? {
        id: tag.id,
        name: tag.name,
        color: tag.color,
        count: 0,
        note: noteByTag.get(tag.id) ?? "",
      };
      issue.count += 1;
      issues.set(tag.id, issue);
    }
  }

  return {
    id: row.id,
    name: row.name ?? "",
    summary: row.summary ?? "",
    publication_links: readLinks(row.publication_links),
    action_links: readLinks(row.action_links),
    industry: row.industry ?? "",
    headquarters: row.headquarters ?? "",
    key_concerns: row.key_concerns ?? "",
    founded_year: row.founded_year ? String(row.founded_year) : "",
    antitrust_status: row.antitrust_status ?? "",
    createdAt: row.created_at,
    entries,
    notesEnabled,
    issues: [...issues.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  };
}
