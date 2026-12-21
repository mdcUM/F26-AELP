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
import type { CategoryAnswer, SubmissionOptions } from "@/lib/submission-options";
import type { HiddenKey } from "@/lib/settings/options";

export type SubmissionPayload = {
  company: string;
  industry: string;
  description: string;
  state: string;
  timeframe: string;
  reporterRole: string;
  categoryAnswers: CategoryAnswer[];
  email: string;
  followUpOk: boolean;
  website: string; //honeypot: hidden from humans
};

type Errors = Partial<Record<keyof SubmissionPayload | `category-${string}`, string>>;

const labelClass = "text-[11px] font-bold uppercase tracking-[0.1em]";
const inputClass = "h-11 rounded-none border-navy/40 px-3 text-sm dark:border-white/30";
const buttonClass =
  "border border-navy px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors disabled:opacity-60 dark:border-white/40";

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={`${id}-error`} className="text-sm text-brand dark:text-red-400">
      {message}
    </p>
  );
}

function SelectField(props: {
  id: string;
  label: string;
  options: readonly string[];
  placeholder: string;
  error?: string;
}) {
  const { id, label, options, placeholder, error } = props;
  return (
    <div className="grid min-w-0 content-start gap-2">
      <Label htmlFor={id} className={`${labelClass} [overflow-wrap:anywhere]`}>
        {label}
      </Label>
      <Select name={id}>
        <SelectTrigger
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full data-[size=default]:h-11 ${inputClass}`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent
          position="popper"
          sideOffset={4}
          className="max-h-72 w-(--radix-select-trigger-width) min-w-0 rounded-none [&_*]:rounded-none"
        >
          {options.map((o) => (
            <SelectItem key={o} value={o} className="[overflow-wrap:anywhere]">
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <FieldError id={id} message={error} />
    </div>
  );
}

const DETAIL_FIELDS = [
  { id: "state", label: "Where? (state)", placeholder: "Select a state" },
  { id: "timeframe", label: "When did this happen?", placeholder: "Select" },
  { id: "reporterRole", label: "You are a...", placeholder: "Select" },
] as const;

type Shown = (key: HiddenKey) => boolean;

function validate(p: SubmissionPayload, shown: Shown): Errors {
  const errors: Errors = {};
  const email = p.email.trim();
  if (!p.company.trim()) errors.company = "Company is required.";
  if (!p.description.trim()) {
    errors.description = "Tell us what you saw or experienced.";
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (p.followUpOk && !email) {
    errors.email = "Add your email so we can follow up.";
  }
  if (shown("form.industry") && !p.industry) errors.industry = "Select an industry.";
  if (shown("form.state") && !p.state) errors.state = "Select a state.";
  if (shown("form.timeframe") && !p.timeframe) errors.timeframe = "Select when this happened.";
  if (shown("form.reporterRole") && !p.reporterRole) {
    errors.reporterRole = "Select your role.";
  }
  for (const { id, value } of p.categoryAnswers) {
    if (!value) errors[`category-${id}`] = "Select an option.";
  }
  return errors;
}

export function SubmissionForm({
  hidden,
  options,
}: {
  hidden: HiddenKey[];
  options: SubmissionOptions;
}) {
  const shown: Shown = (key) => !hidden.includes(key);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [failure, setFailure] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "");
    const payload: SubmissionPayload = {
      company: get("company"),
      industry: get("industry"),
      description: get("description"),
      state: get("state"),
      timeframe: get("timeframe"),
      reporterRole: get("reporterRole"),
      categoryAnswers: options.categories.map(({ id, label }) => ({
        id,
        label,
        value: get(`category-${id}`),
      })),
      email: get("email"),
      followUpOk: data.get("followUpOk") === "on",
      website: get("website"),
    };

    if (payload.website) {
      setStatus("success");
      return;
    }
    const found = validate(payload, shown);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("submitting");
    const result = await submitSubmission(payload);
    setFailure(result.error ?? "");
    setStatus(result.ok ? "success" : "error");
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
            Thank you
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            AELP staff review every submission.
            {shown("form.contact") &&
              " If you left your email and opted in, we may contact you to learn more."}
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
          <Link
            href="/"
            className={`${buttonClass} text-navy hover:bg-navy hover:text-white dark:text-white`}
          >
            Back to articles
          </Link>
        </div>
      </div>
    );
  }

  const details = DETAIL_FIELDS.filter((field) => shown(`form.${field.id}`));

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-7 self-start border border-t-[5px] border-border border-t-brand bg-card p-6 sm:p-8 dark:bg-white/5"
      noValidate
    >
      <div
        className={`grid gap-x-4 gap-y-7 ${shown("form.industry") ? "sm:grid-cols-2" : ""}`}
      >
        <div className="grid content-start gap-2">
          <Label htmlFor="company" className={labelClass}>
            Company
          </Label>
          <Input
            id="company"
            name="company"
            placeholder="e.g. Invitation Homes"
            aria-invalid={Boolean(errors.company)}
            aria-describedby={errors.company ? "company-error" : undefined}
            className={inputClass}
          />
          <FieldError id="company" message={errors.company} />
        </div>
        {shown("form.industry") && (
          <SelectField
            id="industry"
            label="Industry"
            options={options.industry}
            placeholder="Select an industry"
            error={errors.industry}
          />
        )}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="description" className={labelClass}>
          What did you see or experience?
        </Label>
        <textarea
          id="description"
          name="description"
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? "description-error" : undefined}
          className="min-h-36 w-full border border-navy/40 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:border-white/30 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40"
          placeholder="Plain language is great. Include dates, places, and names if you know them."
        />
        <FieldError id="description" message={errors.description} />
      </div>

      {details.length > 0 && (
        <div
          className={`grid gap-x-4 gap-y-7 ${["", "sm:grid-cols-2", "sm:grid-cols-3"][details.length - 1]}`}
        >
          {details.map((field) => (
            <SelectField key={field.id} {...field} options={options[field.id]} error={errors[field.id]} />
          ))}
        </div>
      )}

      {options.categories.length > 0 && (
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
          {options.categories.map(({ id, label, options: choices }) => (
            <SelectField
              key={id}
              id={`category-${id}`}
              label={label}
              options={choices}
              placeholder="Select"
              error={errors[`category-${id}`]}
            />
          ))}
        </div>
      )}

      {shown("form.contact") && (
        <div className="grid gap-x-4 gap-y-7 sm:grid-cols-2">
          <div className="grid content-start gap-2">
            <Label htmlFor="email" className={labelClass}>
              Email (optional)
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClass}
            />
            <FieldError id="email" message={errors.email} />
          </div>
          <div className="flex items-start gap-3 sm:pt-6">
            <Checkbox
              id="followUpOk"
              name="followUpOk"
              className="mt-0.5 size-5 rounded-none border-navy/40 data-checked:border-brand data-checked:bg-brand data-checked:text-white dark:border-white/30 dark:data-checked:bg-brand"
            />
            <label htmlFor="followUpOk" className="cursor-pointer text-sm">
              <span className="font-semibold">AELP can follow up with me</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                Your email is never published or shared.
              </span>
            </label>
          </div>
        </div>
      )}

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
          {status === "submitting" ? "Submitting..." : "Submit report"}
        </button>
        <p className="flex-1 basis-56 text-xs text-muted-foreground">
          Reports are reviewed by AELP staff before any information is used.
        </p>
      </div>
    </form>
  );
}
