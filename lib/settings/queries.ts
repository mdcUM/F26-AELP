import { cache } from "react";
import { connection } from "next/server";
import { cleanQuestionnaire, type Questionnaire } from "@/lib/questionnaire/config";
import { cleanHidden, type HiddenKey } from "@/lib/settings/options";
import { createAdminClient } from "@/lib/supabase/admin";

export const SETTINGS_SETUP_MESSAGE =
  "Settings need a database update first. Run supabase/migrations/20261211_site_settings.sql in Supabase.";
export const QUESTIONNAIRE_SETUP_MESSAGE =
  "The questionnaire needs a database update first. Run supabase/migrations/20261221_questionnaire.sql in Supabase.";

type DatabaseError = { code?: string; message: string };

export function settingsError(error: DatabaseError) {
  // No such table: the settings migration hasn't been run on this database.
  if (error.code === "PGRST205" || error.code === "42P01") return SETTINGS_SETUP_MESSAGE;
  // No such column.
  if (error.code === "PGRST204" || error.code === "42703") return QUESTIONNAIRE_SETUP_MESSAGE;
  return error.message;
}

const getRow = cache(
  async (): Promise<{ row: Record<string, unknown> | null; error: string | null }> => {
    await connection();
    const { data, error } = await createAdminClient()
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();
    if (!error) return { row: data, error: null };

    const message = settingsError(error);
    if (message !== SETTINGS_SETUP_MESSAGE) console.error("site settings failed", message);
    return { row: null, error: message };
  },
);

export async function getSettings(): Promise<{ hidden: HiddenKey[]; error: string | null }> {
  const { row, error } = await getRow();
  return { hidden: cleanHidden(row?.hidden), error };
}

/** For the public site, which shows everything if the settings can't be read. */
export async function getHidden(): Promise<HiddenKey[]> {
  return (await getSettings()).hidden;
}

/** The report form, or the default one if nothing is saved or it can't be read. */
export async function getQuestionnaire(): Promise<{ form: Questionnaire; error: string | null }> {
  const { row, error } = await getRow();
  return {
    form: cleanQuestionnaire(row?.questionnaire),
    error: error ?? (row && !("questionnaire" in row) ? QUESTIONNAIRE_SETUP_MESSAGE : null),
  };
}
