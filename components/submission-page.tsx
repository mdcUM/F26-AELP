import { SubmissionForm } from "@/components/submission-form";
import { asksContact, type Questionnaire } from "@/lib/questionnaire/config";

/** The report page below its header. Also shown as the preview in Admin > Questionnaire. */
export function SubmissionPage({ form, preview }: { form: Questionnaire; preview?: boolean }) {
  const { text } = form;
  // No email question means no follow-up, so those steps go too.
  const steps = form.steps.filter((step) => !step.contactOnly || asksContact(form));
  const Heading = preview ? "h2" : "h1";

  return (
    <div className="w-full max-w-6xl px-6 pt-12 pb-20 grid gap-12 md:grid-cols-[1fr_1.8fr]">
      <div className="flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]">
        {text.eyebrow && (
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
            {text.eyebrow}
          </p>
        )}
        <Heading className="font-display text-4xl font-black uppercase leading-[1.05] tracking-tight text-navy text-balance dark:text-foreground">
          {text.title}
        </Heading>
        {text.intro && (
          <p className="text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
            {text.intro}
          </p>
        )}
        {steps.length > 0 && (
          <ol className="mt-4 flex flex-col border-t border-border">
            {steps.map((step, i) => (
              <li
                key={i}
                className="flex gap-4 border-b border-border py-5 text-sm leading-relaxed"
              >
                <span className="flex size-7 shrink-0 items-center justify-center bg-navy text-xs font-bold text-white dark:bg-white dark:text-navy">
                  {i + 1}
                </span>
                <span>
                  <span className="font-semibold">{step.title}</span>
                  <br />
                  <span className="text-muted-foreground">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <SubmissionForm form={form} preview={preview} />
    </div>
  );
}
