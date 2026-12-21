import { cache } from "react";
import { connection } from "next/server";
import { cleanHidden, type HiddenKey } from "@/lib/settings/options";
import { DEFAULT_OPTIONS, parseSubmissionOptions } from "@/lib/submission-options";
import { createAdminClient } from "@/lib/supabase/admin";

export const SETTINGS_SETUP_MESSAGE =
  "Settings need a database update first. Run supabase/migrations/20261211_site_settings.sql in Supabase.";
const FORM_SETUP_MESSAGE =
  "To edit the form, run supabase/migrations/20261215_submission_form.sql in Supabase.";

export function settingsError(error: { code?: string; message: string }) {
  if (error.code === "42P01") return SETTINGS_SETUP_MESSAGE;
  if (error.code === "PGRST205") return "Settings are unavailable. Check the database schema cache.";
  return error.message;
}

export const getSettings = cache(async () => {
  await connection();
  const { data, error } = await createAdminClient()
    .from("site_settings")
    .select("hidden, updated_at")
    .eq("id", 1)
    .maybeSingle();
  return {
    hidden: cleanHidden(data?.hidden),
    updatedAt: (data?.updated_at ?? null) as string | null,
    error: error ? settingsError(error) : null,
  };
});

export const getSubmissionSettings = cache(async () => {
  await connection();
  // Read all three fields from the same row snapshot. Only PostgreSQL's
  // undefined-column error identifies the supported pre-editor schema.
  const { data, error } = await createAdminClient()
    .from("site_settings")
    .select("hidden, updated_at, submission_form")
    .eq("id", 1)
    .maybeSingle();

  if (error?.code === "42703" && error.message.includes("submission_form")) {
    const { hidden, updatedAt, error: legacyError } = await getSettings();
    return {
      hidden, updatedAt, legacy: true,
      options: !legacyError && updatedAt ? DEFAULT_OPTIONS : null,
      notice: legacyError ?? FORM_SETUP_MESSAGE,
    };
  }

  const hidden = cleanHidden(data?.hidden);
  const updatedAt = (data?.updated_at ?? null) as string | null;
  if (error || (data && (!updatedAt || !Array.isArray(data.hidden) || data.submission_form === undefined))) {
    return {
      hidden, updatedAt, legacy: false, options: null,
      notice: error ? settingsError(error) : "The submission settings are incomplete.",
    };
  }

  // A successful empty query allows an authorized editor to initialize the
  // missing singleton. The public form requires a persisted version first.
  const parsed = parseSubmissionOptions(data?.submission_form ?? DEFAULT_OPTIONS);
  return {
    hidden, updatedAt, legacy: false,
    options: parsed.ok ? parsed.options : null,
    notice: parsed.ok ? null : parsed.message,
  };
});

/** For the public site, which shows everything if the settings can't be read. */
export async function getHidden(): Promise<HiddenKey[]> {
  const { hidden, error } = await getSettings();
  if (error && error !== SETTINGS_SETUP_MESSAGE) console.error("site settings failed", error);
  return hidden;
}
