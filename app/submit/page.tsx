import { Suspense } from "react";
import { SubmissionPage } from "@/components/submission-page";
import { SubmitHeader } from "@/components/submit-header";
import { getQuestionnaire } from "@/lib/settings/queries";

async function CurrentPage() {
  return <SubmissionPage form={(await getQuestionnaire()).form} />;
}

export default function SubmitPage() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <SubmitHeader />
      <Suspense
        fallback={
          <p className="w-full max-w-6xl px-6 pt-12 pb-20 text-sm text-muted-foreground">
            Loading the form...
          </p>
        }
      >
        <CurrentPage />
      </Suspense>
    </main>
  );
}
