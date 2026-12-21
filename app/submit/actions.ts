"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type { SubmissionPayload } from "@/components/submission-form";
import type { HiddenKey } from "@/lib/settings/options";
import { getSubmissionSettings } from "@/lib/settings/queries";
import { BUILT_INS, type CategoryAnswer } from "@/lib/submission-options";

const changed = {
  ok: false,
  error: "The form or its options may have changed. Copy your answer, refresh the page, and send it again.",
};

export async function submitSubmission(
  p: SubmissionPayload,
): Promise<{ ok: boolean; error?: string }> {
  // Honeypot: bots fill the hidden field. Pretend it worked, store nothing.
  if (p?.website) return { ok: true };
  if (typeof p?.company !== "string" || !p.company.trim() ||
      typeof p.description !== "string" || !p.description.trim()) {
    return { ok: false, error: "Invalid submission." };
  }

  const { hidden, options, updatedAt, legacy } = await getSubmissionSettings();
  if (!options || !updatedAt) return { ok: false, error: "Could not verify the form. Please try again later." };

  for (const { id } of BUILT_INS) {
    if (!hidden.includes(`form.${id}`) && !options[id].includes(p[id])) return changed;
  }

  // Older clients omit this property. Check the exact questions, including
  // renames, but always take snapshot labels and IDs from the server.
  const answers = p.categoryAnswers ?? [];
  if (!Array.isArray(answers) || answers.length !== options.categories.length) return changed;
  const snapshots: CategoryAnswer[] = [];
  for (const [index, { id, label, options: choices }] of options.categories.entries()) {
    const answer = answers[index];
    if (answer?.id !== id || answer.label !== label || !choices.includes(answer.value)) return changed;
    snapshots.push({ id, label, value: answer.value });
  }

  const contact = !hidden.includes("form.contact");
  if (contact && (typeof p.email !== "string" || typeof p.followUpOk !== "boolean")) {
    return { ok: false, error: "Invalid submission." };
  }
  // A hidden question isn't asked, so nothing is stored for it.
  const answer = (key: HiddenKey, value: string) =>
    hidden.includes(key) ? null : value.trim() || null;

  const row = {
    proposed_type: "company", // TODO: confirm with Ann and Aiden
    title: p.company.trim(),
    content: p.description.trim(),
    submitter_info: answer("form.contact", p.email),
    industry: answer("form.industry", p.industry),
    state: answer("form.state", p.state),
    timeframe: answer("form.timeframe", p.timeframe),
    reporter_role: answer("form.reporterRole", p.reporterRole),
    // Omit the new column entirely for the original, pre-migration form.
    ...(snapshots.length ? { category_answers: snapshots } : {}),
    follow_up_ok: contact && p.followUpOk,
    status: "new",
  };

  const supabase = createAdminClient();
  // Only an explicitly identified pre-migration database lacks the RPC.
  // Never retry an RPC failure with an unconditional insert.
  const result = legacy
    ? await supabase.from("submissions").insert(row)
    : await supabase.rpc("insert_submission_if_current", {
        expected_version: updatedAt,
        submission: row,
      });
  if (result.error) {
    console.error("submission insert failed", result.error.message);
    return { ok: false, error: "Could not save your submission." };
  }
  if (!legacy && result.data !== true) return changed;
  return { ok: true };
}
