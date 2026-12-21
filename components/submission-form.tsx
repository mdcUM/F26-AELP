"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { submitSubmission } from "@/app/submit/actions";
import { answerErrors, type SubmissionPayload } from "@/lib/questionnaire/answers";
import {
  asksContact,
  LIMITS,
  shownQuestions,
  type Question,
  type Questionnaire,
} from "@/lib/questionnaire/config";

const labelClass = "text-[11px] font-bold uppercase tracking-[0.1em]";
const inputClass = "h-11 rounded-none border-navy/40 px-3 text-sm dark:border-white/30";
const buttonClass =
  "border border-navy px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors disabled:opacity-60 dark:border-white/40";

// Values a real choice can't have, since choices are trimmed.
const OTHER = " other";
const NO_ANSWER = " none";

/** Short questions next to each other share a row; long answers and the email get their own. */
function toRows(questions: Question[]): Question[][] {
  const rows: Question[][] = [];
  let open = false;
  for (const q of questions) {
    const small = q.type === "short" || q.type === "choice";
    if (small && open) rows[rows.length - 1].push(q);
    else rows.push([q]);
    open = small;
  }
  return rows;
}

function rowClass(row: Question[]) {
  if (row[0].type === "contact" || row.length === 2 || row.length > 3) return "sm:grid-cols-2";
  return row.length === 3 ? "sm:grid-cols-3" : "";
}

function ChoiceInput({
  question,
  ...input
}: {
  question: Question;
  id: string;
  "aria-invalid": boolean;
  "aria-describedby"?: string;
}) {
  const { id, options, other, placeholder, required } = question;
  const [value, setValue] = useState("");

  return (
    <>
      <Select name={id} value={value} onValueChange={setValue}>
        <SelectTrigger {...input} className={`w-full data-[size=default]:h-11 ${inputClass}`}>
          <SelectValue placeholder={placeholder || "Select"} />
        </SelectTrigger>
        <SelectContent
          position="popper"
          sideOffset={4}
          className="max-h-72 w-(--radix-select-trigger-width) min-w-0 rounded-none [&_*]:rounded-none"
        >
          {!required && <SelectItem value={NO_ANSWER}>No answer</SelectItem>}
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
          {other && <SelectItem value={OTHER}>Other</SelectItem>}
        </SelectContent>
      </Select>
      {value === OTHER && (
        <Input
          name={`${id}:other`}
          autoFocus
          maxLength={LIMITS.shortAnswer}
          aria-label={`${question.label} (other)`}
          placeholder="Please describe"
          className={inputClass}
        />
      )}
    </>
  );
}

function QuestionField({ question, error }: { question: Question; error?: string }) {
  const { id, type, label, help, placeholder, required } = question;
  const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(" ");
  const input = {
    id,
    "aria-invalid": Boolean(error),
    "aria-describedby": describedBy || undefined,
  };

  return (
    <div className="grid min-w-0 content-start gap-2">
      <Label htmlFor={id} className={`block leading-normal ${labelClass}`}>
        {label}
        {!required && " (optional)"}
      </Label>
      {help && (
        <p id={`${id}-help`} className="-mt-1 text-sm whitespace-pre-line text-muted-foreground">
          {help}
        </p>
      )}
      {type === "choice" ? (
        <ChoiceInput question={question} {...input} />
      ) : type === "long" ? (
        <textarea
          {...input}
          name={id}
          maxLength={LIMITS.longAnswer}
          placeholder={placeholder}
          className="min-h-36 w-full border border-navy/40 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:border-white/30 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
        />
      ) : (
        <Input
          {...input}
          name={id}
          type={type === "contact" ? "email" : "text"}
          maxLength={LIMITS.shortAnswer}
          placeholder={placeholder}
          className={inputClass}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm text-brand dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

export function SubmissionForm({
  form,
  preview = false,
}: {
  form: Questionnaire;
  /** Works like the real form, but nothing is sent. */
  preview?: boolean;
}) {
  const { text } = form;
  const questions = shownQuestions(form);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [failure, setFailure] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (name: string) => String(data.get(name) ?? "");
    const answer = ({ id, type }: Question) => {
      const value = get(id);
      if (type !== "choice") return value;
      if (value === OTHER) return get(`${id}:other`);
      return value === NO_ANSWER ? "" : value;
    };
    const payload: SubmissionPayload = {
      answers: Object.fromEntries(questions.map((q) => [q.id, answer(q)])),
      followUpOk: data.get("followUpOk") === "on",
      website: get("website"),
    };

    if (payload.website) {
      setStatus("success");
      return;
    }
    const found = answerErrors(questions, payload);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      const first = questions.find((q) => found[q.id]);
      if (first) document.getElementById(first.id)?.focus();
      return;
    }
    if (preview) {
      setStatus("success");
      return;
    }

    setStatus("submitting");
    try {
      const result = await submitSubmission(payload);
      setFailure(result.error ?? "");
      setStatus(result.ok ? "success" : "error");
    } catch {
      setFailure("");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-5 self-start border border-t-[5px] border-border border-t-brand bg-card p-6 sm:p-10 dark:bg-white/5"
      >
        <span className="flex size-12 items-center justify-center bg-brand text-white">
          <Check aria-hidden strokeWidth={3} className="size-6" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
            Report received
          </p>
          <h2 className="font-display text-3xl font-black uppercase tracking-tight text-navy dark:text-foreground">
            {text.thanksTitle}
          </h2>
          <p className="max-w-md text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {[text.thanksBody, asksContact(form) && text.thanksContact].filter(Boolean).join(" ")}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setStatus("idle")}
            className={`${buttonClass} bg-navy text-white hover:bg-navy/90 dark:bg-white dark:text-navy dark:hover:bg-white/90`}
          >
            Submit another
          </button>
          {!preview && (
            <Link
              href="/"
              className={`${buttonClass} text-navy hover:bg-navy hover:text-white dark:text-white`}
            >
              Back to articles
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-7 self-start border border-t-[5px] border-border border-t-brand bg-card p-6 sm:p-8 dark:bg-white/5"
      noValidate
    >
      {toRows(questions).map((row) => (
        <div key={row[0].id} className={`grid gap-x-4 gap-y-7 ${rowClass(row)}`}>
          {row.map((question) => (
            <QuestionField key={question.id} question={question} error={errors[question.id]} />
          ))}
          {row[0].type === "contact" && (
            <div className="flex items-start gap-3 sm:pt-6">
              <Checkbox
                id="followUpOk"
                name="followUpOk"
                className="mt-0.5 size-5 rounded-none border-navy/40 data-checked:border-brand data-checked:bg-brand data-checked:text-white dark:border-white/30 dark:data-checked:bg-brand"
              />
              <label htmlFor="followUpOk" className="cursor-pointer text-sm">
                <span className="font-semibold">{text.consentLabel}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {text.consentNote}
                </span>
              </label>
            </div>
          )}
        </div>
      ))}

      {/* Honeypot: hidden from humans, bots tend to fill it */}
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      {status === "error" && (
        <p
          role="alert"
          className="border-l-[5px] border-brand bg-brand/5 px-4 py-3 text-sm dark:bg-brand/15"
        >
          {failure || "Something went wrong. Please try again."}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-6">
        <button
          type="submit"
          disabled={status === "submitting"}
          className={`${buttonClass} bg-navy text-white hover:bg-navy/90 dark:bg-white dark:text-navy dark:hover:bg-white/90`}
        >
          {status === "submitting" ? "Submitting..." : text.submitLabel}
        </button>
        <p className="flex-1 basis-56 text-xs text-muted-foreground">{text.footnote}</p>
      </div>
    </form>
  );
}
