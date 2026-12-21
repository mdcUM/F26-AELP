import { getAccess } from "@/lib/admin/access";
import { createClient } from "@/lib/supabase/server";

/** The report an entry is being written from. Contact details are left out on purpose. */
export type SourceReport = {
  id: number;
  title: string;
  content: string;
  isArticle: boolean;
  details: string;
};

export async function getSourceReport(value: string | undefined): Promise<SourceReport | null> {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) return null;

  const access = await getAccess();
  if (!access?.can("review.view")) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("submissions")
    .select("id, title, content, proposed_type, industry, state, timeframe, reporter_role")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    title: data.title?.trim() ?? "",
    content: data.content?.trim() ?? "",
    isArticle: data.proposed_type === "article",
    details: [data.industry, data.state, data.timeframe, data.reporter_role]
      .filter(Boolean)
      .join(" · "),
  };
}
