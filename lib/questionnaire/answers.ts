import { LIMITS, type Question } from "@/lib/questionnaire/config";

export type SubmissionPayload = {
  /** Answers by question id. The email is the answer to "contact". */
  answers: Record<string, string>;
  followUpOk: boolean;
  /** Honeypot: hidden from humans. */
  website: string;
};

/** An answer to a question AELP added, kept with the wording the person saw. */
export type ExtraAnswer = { question: string; answer: string };

export function answerTo(payload: SubmissionPayload, id: string) {
  const value = payload.answers?.[id];
  return typeof value === "string" ? value.trim() : "";
}

/** What's wrong with a report, by question id. Used by the form and again on the server. */
export function answerErrors(questions: Question[], payload: SubmissionPayload) {
  const errors: Record<string, string> = {};
  for (const q of questions) {
    const answer = answerTo(payload, q.id);
    if (!answer) {
      if (q.type === "contact" && payload.followUpOk) {
        errors[q.id] = "Add your email so we can follow up.";
      } else if (q.required) {
        errors[q.id] =
          q.type === "contact"
            ? "Add your email."
            : q.type === "choice"
              ? "Choose an answer."
              : "Please answer this question.";
      }
      continue;
    }
    const max = q.type === "long" ? LIMITS.longAnswer : LIMITS.shortAnswer;
    if (answer.length > max) errors[q.id] = `Keep it to ${max.toLocaleString("en-US")} characters or fewer.`;
    else if (q.type === "contact" && !/^\S+@\S+\.\S+$/.test(answer)) {
      errors[q.id] = "Enter a valid email address.";
    } else if (q.type === "choice" && !q.other && !q.options.includes(answer)) {
      errors[q.id] = "Choose an answer.";
    }
  }
  return errors;
}

/** Added answers as stored on a report, skipping anything unreadable. */
export function readExtraAnswers(value: unknown): ExtraAnswer[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is ExtraAnswer =>
      typeof item?.question === "string" && typeof item?.answer === "string",
  );
}
