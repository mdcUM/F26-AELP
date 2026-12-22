import { createAdminClient } from "@/lib/supabase/admin";
import { readAccess } from "@/lib/admin/permissions";

/** Ids of everyone who is an owner right now. */
export async function ownerIds(): Promise<string[] | { error: string }> {
  const { data, error } = await createAdminClient().auth.admin.listUsers({ perPage: 1000 });
  if (error) return { error: error.message };
  return data.users.filter((u) => readAccess(u.app_metadata).role === "owner").map((u) => u.id);
}
