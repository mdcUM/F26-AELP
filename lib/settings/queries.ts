import { cache } from "react";
import { connection } from "next/server";
import { cleanHidden, type HiddenKey } from "@/lib/settings/options";
import { createAdminClient } from "@/lib/supabase/admin";

export const SETTINGS_SETUP_MESSAGE =
  "Settings need a database update first. Run supabase/migrations/20261211_site_settings.sql in Supabase.";

/** PGRST205 / 42P01 = no such table: the settings migration hasn't been run on this database. */
export function settingsError(error: { code?: string; message: string }) {
  return error.code === "PGRST205" || error.code === "42P01"
    ? SETTINGS_SETUP_MESSAGE
    : error.message;
}

export const getSettings = cache(
  async (): Promise<{ hidden: HiddenKey[]; error: string | null }> => {
    await connection();
    const { data, error } = await createAdminClient()
      .from("site_settings")
      .select("hidden")
      .eq("id", 1)
      .maybeSingle();
    if (error) return { hidden: [], error: settingsError(error) };
    return { hidden: cleanHidden(data?.hidden), error: null };
  },
);

/** For the public site, which shows everything if the settings can't be read. */
export async function getHidden(): Promise<HiddenKey[]> {
  const { hidden, error } = await getSettings();
  if (error && error !== SETTINGS_SETUP_MESSAGE) console.error("site settings failed", error);
  return hidden;
}
