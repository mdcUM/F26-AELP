import { DEFAULT_QUESTIONNAIRE } from "@/lib/questionnaire/defaults";

export const CUSTOM_TYPES = ["short", "long", "choice"] as const;
export type CustomType = (typeof CUSTOM_TYPES)[number];
export type QuestionType = CustomType | "contact";

export const TYPE_LABELS: Record<QuestionType, string> = {
  short: "Short answer",
  long: "Long answer",
  choice: "Pick one",
  contact: "Email",
};

export type Question = {
  /** A built-in id like "industry", or "q-..." for a question AELP added. */
  id: string;
  type: QuestionType;
  label: string;
  placeholder: string;
  help: string;
  required: boolean;
  hidden: boolean;
  /** Only for "choice". */
  options: string[];
  /** Adds an "Other" choice where people type their own answer. */
  other: boolean;
};

export type Step = {
  title: string;
  body: string;
  /** Only shown while the email question is. */
  contactOnly: boolean;
};

export const TEXT_KEYS = [
  "eyebrow",
  "title",
  "intro",
  "consentLabel",
  "consentNote",
  "submitLabel",
  "footnote",
  "thanksTitle",
  "thanksBody",
  "thanksContact",
] as const;
export type TextKey = (typeof TEXT_KEYS)[number];
export const REQUIRED_TEXT: TextKey[] = ["title", "consentLabel", "submitLabel", "thanksTitle"];

export type Questionnaire = {
  questions: Question[];
  steps: Step[];
  text: Record<TextKey, string>;
};

export const LIMITS = {
  questions: 40,
  options: 150,
  steps: 10,
  label: 200,
  text: 600,
  shortAnswer: 300,
  longAnswer: 10000,
};

/** Every report needs these two, so they can't be hidden or made optional. */
export function isLocked(id: string) {
  return id === "company" || id === "description";
}

const builtIns = new Map(DEFAULT_QUESTIONNAIRE.questions.map((q) => [q.id, q]));

/** Built-in questions fill a fixed place in the review queue. They can be hidden, not deleted. */
export function isBuiltIn(id: string) {
  return builtIns.has(id);
}

const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

/** Drops blank and repeated choices. */
export function cleanOptions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  return value
    .map((option) => text(option, LIMITS.label))
    .filter((option) => {
      const key = option.toLowerCase();
      if (!option || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, LIMITS.options);
}

function cleanQuestion(value: unknown): Question | null {
  const raw = (value ?? {}) as Record<string, unknown>;
  const id = typeof raw.id === "string" ? raw.id : "";
  const builtIn = builtIns.get(id);
  const type = builtIn?.type ?? CUSTOM_TYPES.find((t) => t === raw.type);
  if (!type || (!builtIn && !/^q-[a-z0-9-]{1,60}$/.test(id))) return null;

  return {
    id,
    type,
    label: text(raw.label, LIMITS.label) || (builtIn?.label ?? ""),
    placeholder: text(raw.placeholder, LIMITS.label),
    help: text(raw.help, LIMITS.text),
    required: isLocked(id) || raw.required === true,
    hidden: !isLocked(id) && raw.hidden === true,
    options: type === "choice" ? cleanOptions(raw.options) : [],
    other: type === "choice" && raw.other === true,
  };
}

/** Turns whatever is stored into a form that works. Nothing stored means the default form. */
export function cleanQuestionnaire(value: unknown): Questionnaire {
  if (!value || typeof value !== "object") return DEFAULT_QUESTIONNAIRE;
  const raw = value as Record<string, unknown>;

  const questions: Question[] = [];
  for (const item of Array.isArray(raw.questions) ? raw.questions : []) {
    const question = cleanQuestion(item);
    if (question && !questions.some((q) => q.id === question.id)) questions.push(question);
  }
  for (const builtIn of builtIns.values()) {
    if (questions.some((q) => q.id === builtIn.id)) continue;
    questions.push({ ...builtIn, hidden: !isLocked(builtIn.id) });
  }

  const steps = (Array.isArray(raw.steps) ? raw.steps : [])
    .slice(0, LIMITS.steps)
    .map((step) => ({
      title: text(step?.title, LIMITS.label),
      body: text(step?.body, LIMITS.text),
      contactOnly: step?.contactOnly === true,
    }));

  const rawText = (raw.text ?? {}) as Record<string, unknown>;
  const cleanText = { ...DEFAULT_QUESTIONNAIRE.text };
  for (const key of TEXT_KEYS) {
    if (typeof rawText[key] !== "string") continue;
    const saved = text(rawText[key], LIMITS.text);
    if (saved || !REQUIRED_TEXT.includes(key)) cleanText[key] = saved;
  }

  return { questions, steps, text: cleanText };
}

/** Problems to fix before saving, by question id, "step-0", or text key. */
export function questionnaireErrors(form: Questionnaire): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const q of form.questions) {
    if (!q.label.trim()) errors[q.id] = "Write the question.";
    else if (q.type === "choice") {
      const written = q.options.map((option) => option.trim().toLowerCase()).filter(Boolean);
      if (written.length === 0) errors[q.id] = "Add at least one choice.";
      else if (new Set(written).size < written.length) {
        errors[q.id] = "Two choices are the same. Change or remove one.";
      }
    }
  }
  form.steps.forEach((step, i) => {
    if (!step.title.trim()) errors[`step-${i}`] = "Add a title.";
  });
  for (const key of REQUIRED_TEXT) {
    if (!form.text[key].trim()) errors[key] = "This can't be blank.";
  }
  return errors;
}

export function shownQuestions(form: Questionnaire) {
  return form.questions.filter((q) => !q.hidden);
}

export function asksContact(form: Questionnaire) {
  return form.questions.some((q) => q.type === "contact" && !q.hidden);
}
