"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkPermission, type AccessDenied } from "@/lib/admin/access";
import { idBatches } from "@/lib/admin/id-batches";
import { cleanLinks, type CompanyLink } from "@/lib/companies/links";
import {
  validateCompany,
  type CompanyErrors,
  type CompanyInput,
} from "@/lib/companies/validation";

export type SaveCompanyResult =
  | { ok: true; id: number }
  | { ok: false; errors?: CompanyErrors; message?: string; sessionExpired?: boolean };

// Keeps only what belongs in the database, not the editor's row keys.
function toLinks(links: CompanyLink[]): CompanyLink[] {
  return cleanLinks(links).map(({ title, url }) => ({ title, url }));
}

export async function saveCompany(
  id: number | null,
  input: CompanyInput,
): Promise<SaveCompanyResult> {
  const errors = validateCompany(input);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const denied = await checkPermission(id ? "companies.edit" : "companies.create");
  if (denied) return denied;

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

  const row: Record<string, string | number | null | CompanyLink[]> = {
    name,
    summary: input.summary.trim() || null,
    industry: input.industry.trim() || null,
    headquarters: input.headquarters.trim() || null,
    key_concerns: input.key_concerns.trim() || null,
    founded_year: input.founded_year.trim() ? Number(input.founded_year) : null,
    antitrust_status: input.antitrust_status.trim() || null,
    publication_links: toLinks(input.publication_links),
    action_links: toLinks(input.action_links),
  };
  const write = () =>
    id
      ? supabase.from("companies").update(row).eq("id", id).select("id").single()
      : supabase.from("companies").insert(row).select("id").single();

  let { data, error } = await write();
  // PGRST204 = unknown column: one of the company migrations hasn't been run on this database.
  // Save without that column when nothing was entered for it.
  while (error?.code === "PGRST204") {
    const column = error.message.match(/'(\w+)' column/)?.[1];
    if (!column || !(column in row)) break;
    const value = row[column];
    if (Array.isArray(value) ? value.length > 0 : value !== null) {
      const links = column.endsWith("_links");
      return {
        ok: false,
        message: links
          ? "Links need a database update first. Run supabase/migrations/20261213_company_links.sql in Supabase."
          : "Company facts can't be saved until the database has been updated to store them.",
      };
    }
    delete row[column];
    ({ data, error } = await write());
  }
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/companies");
  revalidatePath("/companies/[id]", "page");

  return { ok: true, id: data!.id };
}

export async function saveIssueNotes(
  companyId: number,
  notes: { tagId: number; note: string }[],
): Promise<{ ok: true } | { ok: false; message: string; sessionExpired?: boolean }> {
  const denied = await checkPermission("companies.edit");
  if (denied) return denied;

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
  revalidatePath("/companies/[id]", "page");
  return { ok: true };
}

export async function setEntryPinned(
  articleId: number,
  pinned: boolean,
): Promise<{ ok: true } | { ok: false; message: string; sessionExpired?: boolean }> {
  const denied = await checkPermission("companies.edit");
  if (denied) return denied;

  const { error } = await createAdminClient()
    .from("articles")
    .update({ is_pinned: pinned })
    .eq("id", articleId);
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/companies/[id]", "page");
  revalidatePath("/companies/[id]", "page");
  return { ok: true };
}

export type DeleteCompanyResult =
  | { ok: true }
  | { ok: false; message?: string; sessionExpired?: boolean };

export async function deleteCompany(id: number): Promise<DeleteCompanyResult> {
  const result = await deleteCompanies([id]);
  return result.ok ? { ok: true } : result;
}

export async function deleteCompanies(
  ids: number[],
): Promise<{ ok: true; count: number } | AccessDenied> {
  const denied = await checkPermission("companies.delete");
  if (denied) return denied;

  const supabase = createAdminClient();
  const batches = idBatches(ids);

  // Block deletes that would orphan articles, before anything is removed.
  let articles = 0;
  for (const batch of batches) {
    const { count, error } = await supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .in("company_id", batch);
    if (error) return { ok: false, message: error.message };
    articles += count ?? 0;
  }
  if (articles > 0) {
    const subject = ids.length === 1 ? "This company has" : "These companies have";
    return {
      ok: false,
      message: `${subject} ${articles} article${articles === 1 ? "" : "s"}. Reassign or delete them first.`,
    };
  }

  let count = 0;
  let failed: string | null = null;
  for (const batch of batches) {
    // Issue notes belong to the company, and can outlast the articles they were written about.
    const { error: notesError } = await supabase
      .from("company_issue_notes")
      .delete()
      .in("company_id", batch);
    const { data, error } = notesError
      ? { data: null, error: notesError }
      : await supabase.from("companies").delete().in("id", batch).select("id");
    if (error) {
      // 23503 = foreign key violation (some other table still references it)
      failed =
        error.code === "23503" ? "A company is still referenced by other records." : error.message;
      break;
    }
    count += data?.length ?? 0;
  }

  revalidatePath("/admin/companies");
  revalidatePath("/");
  revalidatePath("/companies/[id]", "page");
  return failed ? { ok: false, message: failed } : { ok: true, count };
}
