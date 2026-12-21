"use server";

import { revalidatePath } from "next/cache";
import { checkPermission } from "@/lib/admin/access";
import { idBatches } from "@/lib/admin/id-batches";
import {
  isMissingStatus,
  isReviewStatus,
  TODO_SETUP_MESSAGE,
  type ReviewStatus,
} from "@/lib/review/statuses";
import { createAdminClient } from "@/lib/supabase/admin";

type Failed = { ok: false; message: string };
export type PreviousStatus = { id: number; status: string };

function failure(error: { code?: string; message: string }): Failed {
  return { ok: false, message: isMissingStatus(error) ? TODO_SETUP_MESSAGE : error.message };
}

/** Moves reports to one status, and returns where each one was so the move can be undone. */
export async function moveSubmissions(
  ids: number[],
  status: ReviewStatus,
): Promise<{ ok: true; previous: PreviousStatus[] } | Failed> {
  const denied = await checkPermission("review.manage");
  if (denied) return denied;
  if (!isReviewStatus(status)) return { ok: false, message: "Unknown status." };

  const supabase = createAdminClient();
  const previous: PreviousStatus[] = [];
  for (const batch of idBatches(ids)) {
    const { data, error } = await supabase.from("submissions").select("id, status").in("id", batch);
    if (error) return failure(error);
    const { error: updateError } = await supabase
      .from("submissions")
      .update({ status })
      .in("id", batch);
    if (updateError) return failure(updateError);
    previous.push(...data);
  }

  revalidatePath("/admin/review");
  return { ok: true, previous };
}

export async function undoMove(previous: PreviousStatus[]): Promise<{ ok: true } | Failed> {
  const denied = await checkPermission("review.manage");
  if (denied) return denied;

  const supabase = createAdminClient();
  for (const status of new Set(previous.map((p) => p.status))) {
    const ids = previous.filter((p) => p.status === status).map((p) => p.id);
    for (const batch of idBatches(ids)) {
      const { error } = await supabase.from("submissions").update({ status }).in("id", batch);
      if (error) return failure(error);
    }
  }

  revalidatePath("/admin/review");
  return { ok: true };
}

export async function deleteSubmissions(
  ids: number[],
): Promise<{ ok: true; count: number } | Failed> {
  const denied = await checkPermission("review.manage");
  if (denied) return denied;

  const supabase = createAdminClient();
  let count = 0;
  for (const batch of idBatches(ids)) {
    const { data, error } = await supabase
      .from("submissions")
      .delete()
      .in("id", batch)
      .select("id");
    if (error) return failure(error);
    count += data.length;
  }

  revalidatePath("/admin/review");
  return { ok: true, count };
}

export async function updateNotes(
  id: number,
  notes: string | null,
): Promise<{ ok: true } | Failed> {
  const denied = await checkPermission("review.manage");
  if (denied) return denied;

  const { error } = await createAdminClient().from("submissions").update({ notes }).eq("id", id);
  if (error) return failure(error);

  revalidatePath("/admin/review");
  return { ok: true };
}
