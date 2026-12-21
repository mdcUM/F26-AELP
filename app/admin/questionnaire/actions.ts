"use server";

import { revalidatePath } from "next/cache";
import { checkPermission, type AccessDenied } from "@/lib/admin/access";
import {
  cleanQuestionnaire,
  LIMITS,
  questionnaireErrors,
  type Questionnaire,
} from "@/lib/questionnaire/config";
import { settingsError } from "@/lib/settings/queries";
import { createAdminClient } from "@/lib/supabase/admin";

export async function saveQuestionnaire(
  input: Questionnaire,
): Promise<{ ok: true; form: Questionnaire } | AccessDenied> {
  const denied = await checkPermission("questionnaire.manage");
  if (denied) return denied;

  const form = cleanQuestionnaire(input);
  if (form.questions.length > LIMITS.questions) {
    return { ok: false, message: `The form can have up to ${LIMITS.questions} questions.` };
  }
  if (Object.keys(questionnaireErrors(form)).length > 0) {
    return { ok: false, message: "Fix the highlighted fields." };
  }

  const { error } = await createAdminClient()
    .from("site_settings")
    .upsert({ id: 1, questionnaire: form, updated_at: new Date().toISOString() });
  if (error) return { ok: false, message: settingsError(error) };

  revalidatePath("/admin/questionnaire");
  revalidatePath("/submit");
  return { ok: true, form };
}
