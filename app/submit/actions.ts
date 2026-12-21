"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import type { SubmissionPayload } from "@/components/submission-form";
import type { HiddenKey } from "@/lib/settings/options";
import { getHidden } from "@/lib/settings/queries";
import { INDUSTRIES, REPORTER_ROLES, STATES, TIMEFRAMES } from "@/lib/submission-options";

const isAllowed = (list: readonly string[], v: string) => list.includes(v);

export async function submitSubmission(
  p: SubmissionPayload,
): Promise<{ ok: boolean; error?: string }> {
  // Honeypot: bots fill the hidden field. Pretend it worked, store nothing.
  if (p.website) return { ok: true };

  // Never trust the client: re-check on the server
  if (!p.company.trim() || !p.description.trim()) {
    return { ok: false, error: "Invalid submission." };
  }

  const hidden = await getHidden();
  const choices = [
    { key: "form.industry", value: p.industry, list: INDUSTRIES },
    { key: "form.state", value: p.state, list: STATES },
    { key: "form.timeframe", value: p.timeframe, list: TIMEFRAMES },
    { key: "form.reporterRole", value: p.reporterRole, list: REPORTER_ROLES },
  ] as const;
  for (const { key, value, list } of choices) {
    if (hidden.includes(key) || isAllowed(list, value)) continue;
    return {
      ok: false,
      error: value
        ? "Invalid submission."
        : // A question was turned back on in Settings while this form was open.
          "This form has changed since you opened it. Copy your answer, refresh the page, and send it again.",
    };
  }
  // A hidden question isn't asked, so nothing is stored for it.
  const answer = (key: HiddenKey, value: string) =>
    hidden.includes(key) ? null : value.trim() || null;

  const supabase = createAdminClient();

  const { error } = await supabase.from("submissions").insert({
    proposed_type: "company", // TODO: confirm with Ann and Aiden
    title: p.company.trim(),
    content: p.description.trim(),
    submitter_info: answer("form.contact", p.email),
    industry: answer("form.industry", p.industry),
    state: answer("form.state", p.state),
    timeframe: answer("form.timeframe", p.timeframe),
    reporter_role: answer("form.reporterRole", p.reporterRole),
    follow_up_ok: !hidden.includes("form.contact") && p.followUpOk,
    status: "new",
  });

  if (error) {
    console.error("submission insert failed", error.message);
    return { ok: false, error: "Could not save your submission." };
  }
  return { ok: true };
}