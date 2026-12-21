import { getAccess } from "@/lib/admin/access";
import { readCategoryAnswers, type CategoryAnswer } from "@/lib/submission-options";
import { createClient } from "@/lib/supabase/server";

/** The report an entry is being written from. Contact details are left out on purpose. */
export type SourceReport = {
  id: number;
  title: string;
  content: string;
  isArticle: boolean;
  details: string;
  categoryAnswers: CategoryAnswer[];
};

export async function getSourceReport(value: string | undefined): Promise<SourceReport | null> {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id <= 0) return null;

  const access = await getAccess();
  if (!access?.can("review.view")) return null;

  const supabase = await createClient();
  const fields = "id, title, content, proposed_type, industry, state, timeframe, reporter_role";
  const current = await supabase
    .from("submissions")
    .select(`${fields}, category_answers` as const)
    .eq("id", id)
    .maybeSingle();

  // Keep Create entry usable on databases predating the form migration.
  const { data, error } =
    current.error?.code === "42703" && current.error.message.includes("category_answers")
      ? await supabase.from("submissions").select(fields).eq("id", id).maybeSingle()
      : current;
  if (error) throw error;
  if (!data) return null;

  return {
    id: data.id,
    title: data.title?.trim() ?? "",
    content: data.content?.trim() ?? "",
    isArticle: data.proposed_type === "article",
    categoryAnswers: readCategoryAnswers("category_answers" in data ? data.category_answers : null),
    details: [data.industry, data.state, data.timeframe, data.reporter_role]
      .filter(Boolean)
      .join(" · "),
  };
}
