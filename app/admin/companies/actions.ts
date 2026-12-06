"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import {
  validateCompany,
  type CompanyErrors,
  type CompanyInput,
} from "@/lib/companies/validation";

export type SaveCompanyResult =
  | { ok: true; id: number }
  | { ok: false; errors?: CompanyErrors; message?: string; sessionExpired?: boolean };

export async function saveCompany(
  id: number | null,
  input: CompanyInput,
): Promise<SaveCompanyResult> {
  const errors = validateCompany(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const { data: auth } = await (await createClient()).auth.getClaims();
  if (!auth) return { ok: false, sessionExpired: true, message: "Your session expired. Sign in again." };

  const supabase = createAdminClient();
  const name = input.name.trim();

  // The public URL comes from the name, so names must be unique (case-insensitive).
  // Escape LIKE wildcards so ilike behaves as an exact match.
  const pattern = name.replace(/[\\%_]/g, "\\$&");
  let dupQuery = supabase.from("companies").select("id").ilike("name", pattern);
  if (id) dupQuery = dupQuery.neq("id", id);
  const { data: dupes, error: dupError } = await dupQuery.limit(1);
  if (dupError) return { ok: false, message: dupError.message };
  if (dupes && dupes.length > 0) {
    return { ok: false, errors: { name: "A company with this name already exists." } };
  }

  const row = {
    name,
    summary: input.summary.trim() || null,
    aelp_publications: input.aelp_publications.trim() || null,
    ways_to_act: input.ways_to_act.trim() || null,
  };

  const { data, error } = id
    ? await supabase.from("companies").update(row).eq("id", id).select("id").single()
    : await supabase.from("companies").insert(row).select("id").single();
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/companies");
  revalidatePath("/companies/[slug]", "page");

  return { ok: true, id: data.id };
}

export async function saveIssueNotes(
  companyId: number,
  notes: { tagId: number; note: string }[],
): Promise<{ ok: true } | { ok: false; message: string; sessionExpired?: boolean }> {
  const { data: auth } = await (await createClient()).auth.getClaims();
  if (!auth) return { ok: false, sessionExpired: true, message: "Your session expired. Sign in again." };

  const supabase = createAdminClient();
  const filled = notes
    .map((n) => ({ company_id: companyId, tag_id: n.tagId, note: n.note.trim() }))
    .filter((n) => n.note);
  const cleared = notes.filter((n) => !n.note.trim()).map((n) => n.tagId);

  if (filled.length > 0) {
    const { error } = await supabase.from("company_issue_notes").upsert(filled);
    if (error) return { ok: false, message: error.message };
  }
  if (cleared.length > 0) {
    const { error } = await supabase
      .from("company_issue_notes")
      .delete()
      .eq("company_id", companyId)
      .in("tag_id", cleared);
    if (error) return { ok: false, message: error.message };
  }

  revalidatePath("/admin/companies/[id]", "page");
  revalidatePath("/companies/[slug]", "page");
  return { ok: true };
}

export async function setEntryPinned(
  articleId: number,
  pinned: boolean,
): Promise<{ ok: true } | { ok: false; message: string; sessionExpired?: boolean }> {
  const { data: auth } = await (await createClient()).auth.getClaims();
  if (!auth) return { ok: false, sessionExpired: true, message: "Your session expired. Sign in again." };

  const { error } = await createAdminClient()
    .from("articles")
    .update({ is_pinned: pinned })
    .eq("id", articleId);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/companies/[id]", "page");
  revalidatePath("/companies/[slug]", "page");
  return { ok: true };
}

export type DeleteCompanyResult =
  | { ok: true }
  | { ok: false; message?: string; sessionExpired?: boolean };

export async function deleteCompany(id: number): Promise<DeleteCompanyResult> {
  const { data: auth } = await (await createClient()).auth.getClaims();
  if (!auth) {
    return { ok: false, sessionExpired: true, message: "Your session expired. Sign in again." };
  }

  const supabase = createAdminClient();

  // Block deletes that would orphan articles
  const { count, error: countError } = await supabase
    .from("articles")
    .select("id", { count: "exact", head: true })
    .eq("company_id", id);
  if (countError) return { ok: false, message: countError.message };
  if (count && count > 0) {
    return {
      ok: false,
      message: `This company has ${count} article${count === 1 ? "" : "s"}. Reassign or delete them first.`,
    };
  }

  const { error } = await supabase.from("companies").delete().eq("id", id);
  if (error) {
    // 23503 = foreign key violation (some other table still references it)
    if (error.code === "23503") {
      return { ok: false, message: "This company is still referenced by other records." };
    }
    return { ok: false, message: error.message };
  }

  revalidatePath("/admin/companies");
  revalidatePath("/companies/[slug]", "page");
  return { ok: true };
}