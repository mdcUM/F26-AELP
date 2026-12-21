import { Suspense } from "react";
import { SubmissionForm } from "@/components/submission-form";
import { SubmitHeader } from "@/components/submit-header";
import { getSubmissionSettings } from "@/lib/settings/queries";

const STEPS = [
  { title: "We read every report.", body: "AELP staff review each submission by hand." },
  {
    title: "We decide where it goes.",
    body: "Each report is set aside for follow-up, marked as reviewed, or filtered out as spam.",
  },
  { title: "We may follow up.", body: "Only if you leave your email and opt in." },
];

function Steps({ steps }: { steps: typeof STEPS }) {
  return (
    <ol className="mt-4 flex flex-col border-t border-border">
      {steps.map((s, i) => (
        <li key={s.title} className="flex gap-4 border-b border-border py-5 text-sm leading-relaxed">
          <span className="flex size-7 shrink-0 items-center justify-center bg-navy text-xs font-bold text-white dark:bg-white dark:text-navy">
            {i + 1}
          </span>
          <span>
            <span className="font-semibold">{s.title}</span>
            <br />
            <span className="text-muted-foreground">{s.body}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

// No email question means no follow-up, so that step goes too.
async function CurrentSteps() {
  const { hidden } = await getSubmissionSettings();
  return <Steps steps={hidden.includes("form.contact") ? STEPS.slice(0, 2) : STEPS} />;
}

async function CurrentForm() {
  const { hidden, options, updatedAt } = await getSubmissionSettings();
  if (!options || !updatedAt) return <p role="alert">Couldn’t load the form. Please try again later.</p>;
  return <SubmissionForm hidden={hidden} options={options} />;
}

export default function SubmitPage() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <SubmitHeader />
      <div className="w-full max-w-6xl px-6 pt-12 pb-20 grid gap-12 md:grid-cols-[1fr_1.8fr]">
        <div className="flex flex-col gap-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
            Public reporting
          </p>
          <h1 className="font-display text-4xl font-black uppercase leading-[1.05] tracking-tight text-navy text-balance dark:text-foreground">Seen something? Report it.</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            AELP reviews every submission. Nothing is published without review. You can
            submit anonymously.
          </p>
          <Suspense fallback={<Steps steps={STEPS.slice(0, 2)} />}>
            <CurrentSteps />
          </Suspense>
        </div>
        <Suspense
          fallback={
            <div className="min-h-[640px] self-start border border-t-[5px] border-border border-t-brand bg-card p-8 text-sm text-muted-foreground dark:bg-white/5">
              Loading the form...
            </div>
          }
        >
          <CurrentForm />
        </Suspense>
      </div>
    </main>
  );
}