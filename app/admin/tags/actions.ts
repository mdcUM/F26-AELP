"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkPermission } from "@/lib/admin/access";
import { normalizeHex } from "@/lib/tags/colors";
import { slugifyTag, validateTagName } from "@/lib/tags/validation";

export type TagResult =
  | { ok: true; warning?: string }
  | { ok: false; message: string; sessionExpired?: boolean };

function revalidate() {
  revalidatePath("/admin/tags");
  revalidatePath("/admin/entries", "layout");
  revalidatePath("/admin/companies", "layout");
  revalidatePath("/");
  revalidatePath("/companies/[id]", "page");
}

export async function saveTag(
  id: number | null,
  name: string,
  color: string,
): Promise<TagResult> {
  const invalid = validateTagName(name);
  if (invalid) return { ok: false, message: invalid };
  const hex = normalizeHex(color);
  if (!hex) return { ok: false, message: "Enter a color as a hex code, like #B92E36." };
  const denied = await checkPermission("tags.manage");
  if (denied) return denied;

  const supabase = createAdminClient();
  const row = { name: name.trim(), name_slug: slugifyTag(name) };

  let dupQuery = supabase.from("tags").select("id").eq("name_slug", row.name_slug);
  if (id) dupQuery = dupQuery.neq("id", id);
  const { data: dupes, error: dupError } = await dupQuery.limit(1);
  if (dupError) return { ok: false, message: dupError.message };
  if (dupes.length > 0) return { ok: false, message: "A tag with this name already exists." };

  const write = (values: typeof row & { color?: string }) =>
    id
      ? supabase.from("tags").update(values).eq("id", id)
      : supabase.from("tags").insert(values);

  let { error } = await write({ ...row, color: hex });
  // PGRST204 = unknown column: the tag colors migration hasn't been run on this database.
  const noColors = error?.code === "PGRST204";
  if (noColors) ({ error } = await write(row));
  if (error) return { ok: false, message: error.message };

  revalidate();
  return {
    ok: true,
    warning: noColors
      ? "The name was saved, but colors need a database update first. Run supabase/migrations/20261212_tag_colors.sql in Supabase."
      : undefined,
  };
}

export async function deleteTag(id: number): Promise<TagResult> {
  const denied = await checkPermission("tags.manage");
  if (denied) return denied;

  const supabase = createAdminClient();
  const { error: linkError } = await supabase.from("article_tags").delete().eq("tag_id", id);
  if (linkError) return { ok: false, message: linkError.message };

  const { error } = await supabase.from("tags").delete().eq("id", id);
  if (error) return { ok: false, message: error.message };

  revalidate();
  return { ok: true };
}
