"use server";

import { revalidatePath } from "next/cache";
import { checkPermission, type AccessDenied } from "@/lib/admin/access";
import { cleanHidden, type HiddenKey } from "@/lib/settings/options";
import { settingsError } from "@/lib/settings/queries";
import { createAdminClient } from "@/lib/supabase/admin";

export async function saveSettings(hidden: HiddenKey[]): Promise<{ ok: true } | AccessDenied> {
  const denied = await checkPermission("settings.manage");
  if (denied) return denied;

  const { error } = await createAdminClient()
    .from("site_settings")
    .upsert({ id: 1, hidden: cleanHidden(hidden), updated_at: new Date().toISOString() });
  if (error) return { ok: false, message: settingsError(error) };

  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/submit");
  revalidatePath("/companies/[id]", "page");
  return { ok: true };
}
