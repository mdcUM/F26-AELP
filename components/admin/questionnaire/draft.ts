import type { Question, Questionnaire, Step } from "@/lib/questionnaire/config";

// While editing, choices and steps carry a key so their rows stay put when reordered.
export type DraftOption = { key: string; value: string };
export type DraftQuestion = Omit<Question, "options"> & { options: DraftOption[] };
export type DraftStep = Step & { key: string };
export type Draft = Omit<Questionnaire, "questions" | "steps"> & {
  questions: DraftQuestion[];
  steps: DraftStep[];
};

export const newKey = () => crypto.randomUUID();

export function toDraft(form: Questionnaire): Draft {
  return {
    ...form,
    questions: form.questions.map((q) => ({
      ...q,
      options: q.options.map((value, i) => ({ key: `${q.id}-${i}`, value })),
    })),
    steps: form.steps.map((step, i) => ({ ...step, key: `step-${i}` })),
  };
}

export function fromDraft(draft: Draft): Questionnaire {
  return {
    ...draft,
    questions: draft.questions.map((q) => ({ ...q, options: q.options.map((o) => o.value) })),
    steps: draft.steps.map(({ title, body, contactOnly }) => ({ title, body, contactOnly })),
  };
}
