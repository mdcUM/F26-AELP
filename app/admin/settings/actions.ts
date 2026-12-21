"use server";

import { revalidatePath } from "next/cache";
import { checkPermission, type AccessDenied } from "@/lib/admin/access";
import { cleanHidden, type HiddenKey } from "@/lib/settings/options";
import { getSubmissionSettings, settingsError } from "@/lib/settings/queries";
import { BUILT_INS, parseSubmissionOptions, type BuiltIn, type SubmissionOptions } from "@/lib/submission-options";
import { createAdminClient } from "@/lib/supabase/admin";

type SaveResult = { ok: true; updatedAt: string } | AccessDenied;
const conflict = "Settings changed in another window. Refresh the page before saving again.";

// Both pages can change questionnaire visibility. Check the version in the
// write itself so a stale editor can't undo changes made on the other page.
async function writeSettings(
  changes: { hidden: HiddenKey[]; submission_form?: SubmissionOptions },
  version: string | null,
): Promise<SaveResult> {
  const table = createAdminClient().from("site_settings");
  // Always advance the version, even on a repeated or backwards clock tick.
  const previous = version === null ? 0 : Date.parse(version);
  if (!Number.isFinite(previous)) return { ok: false, message: conflict };
  const updatedAt = new Date(Math.max(Date.now(), previous + 1)).toISOString();
  const row = { ...changes, updated_at: updatedAt };
  const query = version === null
    ? table.insert({ id: 1, ...row })
    : table.update(row).eq("id", 1).eq("updated_at", version);
  const { data, error } = await query.select("updated_at").maybeSingle();
  if (error?.code === "23505") return { ok: false, message: conflict };
  if (error) return { ok: false, message: settingsError(error) };
  if (!data) return { ok: false, message: conflict };

  revalidatePath("/admin/settings");
  revalidatePath("/admin/settings/submission-form");
  revalidatePath("/submit");
  if (!changes.submission_form) {
    revalidatePath("/");
    revalidatePath("/companies/[id]", "page");
  }
  return { ok: true, updatedAt: data.updated_at };
}

export async function saveSettings(hidden: HiddenKey[], version: string | null): Promise<SaveResult> {
  const denied = await checkPermission("settings.manage");
  if (denied) return denied;
  return writeSettings({ hidden: cleanHidden(hidden) }, version);
}

export async function saveSubmissionForm(
  input: SubmissionOptions,
  hiddenFields: BuiltIn[],
  version: string | null,
): Promise<SaveResult> {
  const denied = await checkPermission("settings.manage");
  if (denied) return denied;

  const parsed = parseSubmissionOptions(input);
  if (!parsed.ok) return parsed;
  if (!Array.isArray(hiddenFields) || hiddenFields.some((key) => !BUILT_INS.some(({ id }) => id === key))) {
    return { ok: false, message: "Invalid dropdown visibility." };
  }

  const current = await getSubmissionSettings();
  if (current.notice) return { ok: false, message: current.notice };
  if (current.updatedAt !== version) return { ok: false, message: conflict };

  // Preserve contact preferences and unrelated article and company filters.
  const hidden = current.hidden.filter((key) => !BUILT_INS.some(({ id }) => key === `form.${id}`));
  for (const id of hiddenFields) hidden.push(`form.${id}`);
  return writeSettings({ hidden: cleanHidden(hidden), submission_form: parsed.options }, version);
}
