"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import {
  answerErrors,
  answerTo,
  type ExtraAnswer,
  type SubmissionPayload,
} from "@/lib/questionnaire/answers";
import { isBuiltIn, shownQuestions } from "@/lib/questionnaire/config";
import { getQuestionnaire } from "@/lib/settings/queries";

export async function submitSubmission(
  p: SubmissionPayload,
): Promise<{ ok: boolean; error?: string }> {
  // Honeypot: bots fill the hidden field. Pretend it worked, store nothing.
  if (p.website) return { ok: true };

  const { form } = await getQuestionnaire();
  const questions = shownQuestions(form);

  // Never trust the client: re-check on the server. The form checks the same things before
  // sending, so a problem here usually means the questions were edited while it was open.
  if (Object.keys(answerErrors(questions, p)).length > 0) {
    return {
      ok: false,
      error:
        "This form has changed since you opened it. Copy your answers, refresh the page, and send it again.",
    };
  }

  // A hidden question isn't asked, so nothing is stored for it.
  const answer = (id: string) =>
    questions.some((q) => q.id === id) ? answerTo(p, id) || null : null;

  const extra: ExtraAnswer[] = questions
    .filter((q) => !isBuiltIn(q.id) && answerTo(p, q.id))
    .map((q) => ({ question: q.label, answer: answerTo(p, q.id) }));

  const { error } = await createAdminClient()
    .from("submissions")
    .insert({
      proposed_type: "company", // TODO: confirm with Ann and Aiden
      title: answer("company"),
      content: answer("description"),
      submitter_info: answer("contact"),
      industry: answer("industry"),
      state: answer("state"),
      timeframe: answer("timeframe"),
      reporter_role: answer("reporterRole"),
      follow_up_ok: answer("contact") !== null && p.followUpOk === true,
      status: "new",
      ...(extra.length > 0 && { answers: extra }),
    });

  if (error) {
    console.error("submission insert failed", error.message);
    return { ok: false, error: "Could not save your submission." };
  }
  return { ok: true };
}
