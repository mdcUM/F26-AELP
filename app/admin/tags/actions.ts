"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { slugifyTag, validateTagName } from "@/lib/tags/validation";

export type TagResult = { ok: true } | { ok: false; message: string; sessionExpired?: boolean };

const SESSION_EXPIRED = {
  ok: false,
  sessionExpired: true,
  message: "Your session expired. Sign in again.",
} as const;

async function signedIn() {
  const { data } = await (await createClient()).auth.getClaims();
  return Boolean(data);
}

function revalidate() {
  revalidatePath("/admin/tags");
  revalidatePath("/admin/entries", "layout");
  revalidatePath("/admin/companies", "layout");
}

export async function saveTag(id: number | null, name: string): Promise<TagResult> {
  const invalid = validateTagName(name);
  if (invalid) return { ok: false, message: invalid };
  if (!(await signedIn())) return SESSION_EXPIRED;

  const supabase = createAdminClient();
  const row = { name: name.trim(), name_slug: slugifyTag(name) };

  let dupQuery = supabase.from("tags").select("id").eq("name_slug", row.name_slug);
  if (id) dupQuery = dupQuery.neq("id", id);
  const { data: dupes, error: dupError } = await dupQuery.limit(1);
  if (dupError) return { ok: false, message: dupError.message };
  if (dupes.length > 0) return { ok: false, message: "A tag with this name already exists." };

  const { error } = id
    ? await supabase.from("tags").update(row).eq("id", id)
    : await supabase.from("tags").insert(row);
  if (error) return { ok: false, message: error.message };

  revalidate();
  return { ok: true };
}

export async function deleteTag(id: number): Promise<TagResult> {
  if (!(await signedIn())) return SESSION_EXPIRED;

  const supabase = createAdminClient();
  const { error: linkError } = await supabase.from("article_tags").delete().eq("tag_id", id);
  if (linkError) return { ok: false, message: linkError.message };

  const { error } = await supabase.from("tags").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  revalidate();
  return { ok: true };
}
