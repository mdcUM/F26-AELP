"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkPermission, type AccessDenied } from "@/lib/admin/access";
import { idBatches } from "@/lib/admin/id-batches";
import { cleanLinks } from "@/lib/companies/links";
import { validateEntry, type EntryErrors } from "@/lib/entries/validation";
import type { EntryInput, EntryStatus } from "@/lib/types";

export type SaveEntryResult =
  | { ok: true; id: number; reportReviewed?: boolean }
  | { ok: false; errors?: EntryErrors; message?: string };

export async function saveEntry(
  id: number | null,
  input: EntryInput,
  status: EntryStatus,
  /** The review queue report a new entry was written from. */
  reportId?: number,
): Promise<SaveEntryResult> {
  const errors = validateEntry(input, status);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const denied = await checkPermission(id ? "entries.edit" : "entries.create");
  if (denied) return denied;

  const supabase = createAdminClient();

  const row = {
    headline: input.headline.trim(),
    summary: input.summary.trim(),
    source_link: input.source_link.trim() || null,
    date: input.date || null,
    company_id: input.company_id,
    is_pinned: input.is_pinned,
    related_links: cleanLinks(input.related_links).map(({ title, url }) => ({ title, url })),
    status,
  };

  const { data, error } = id
    ? await supabase.from("articles").update(row).eq("id", id).select("id").single()
    : await supabase.from("articles").insert(row).select("id").single();
  if (error) return { ok: false, message: error.message };

  const articleId: number = data.id;

  const { error: clearError } = await supabase
    .from("article_tags")
    .delete()
    .eq("article_id", articleId);
  if (clearError) return { ok: false, message: clearError.message };

  if (input.tag_ids.length > 0) {
    const { error: tagError } = await supabase
      .from("article_tags")
      .insert(input.tag_ids.map((tag_id) => ({ article_id: articleId, tag_id })));
    if (tagError) return { ok: false, message: tagError.message };
  }

  // The entry is saved either way; if this fails the report just stays where it is.
  let reportReviewed = false;
  if (!id && Number.isSafeInteger(reportId) && !(await checkPermission("review.manage"))) {
    const { data: moved } = await supabase
      .from("submissions")
      .update({ status: "reviewed" })
      .eq("id", reportId)
      .select("id");
    reportReviewed = Boolean(moved?.length);
    revalidatePath("/admin/review");
  }

  revalidatePath("/admin/entries");
  revalidatePath("/");

  return { ok: true, id: articleId, reportReviewed };
}

export type DeleteEntryResult =
  { ok: true } | { ok: false; message: string; sessionExpired?: boolean };

export async function deleteEntry(id: number): Promise<DeleteEntryResult> {
  const result = await deleteEntries([id]);
  return result.ok ? { ok: true } : result;
}

export async function deleteEntries(
  ids: number[],
): Promise<{ ok: true; count: number } | AccessDenied> {
  const denied = await checkPermission("entries.edit");
  if (denied) return denied;

  const supabase = createAdminClient();

  let count = 0;
  let failed: string | null = null;

  for (const batch of idBatches(ids)) {
    // Remove tag links first so the article delete isn't blocked by the foreign key.
    const { error: tagError } = await supabase
      .from("article_tags")
      .delete()
      .in("article_id", batch);
    const { data, error } = tagError
      ? { data: null, error: tagError }
      : await supabase.from("articles").delete().in("id", batch).select("id");
    if (error) {
      failed = error.message;
      break;
    }
    count += data?.length ?? 0;
  }

  revalidatePath("/admin/entries");
  revalidatePath("/");
  revalidatePath("/companies/[id]", "page");

  return failed ? { ok: false, message: failed } : { ok: true, count };
}
