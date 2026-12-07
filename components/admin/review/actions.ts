"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { checkPermission } from "@/lib/admin/access";

async function requireReviewAccess() {
  const denied = await checkPermission("review.manage");
  if (denied) throw new Error(denied.message);
}

export async function setStatus(id: string, status: string) {
  await requireReviewAccess();
  const supabase = await createClient();
  const { error } = await supabase
    .from("submissions")
    .update({ status })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin/review");
}

export async function updateNotes(id: string, notes: string | null) {
  await requireReviewAccess();
  const supabase = await createClient();
  const { error } = await supabase
    .from("submissions")
    .update({ notes })
    .eq("id", id);

  if (error) throw new Error(error.message);
}