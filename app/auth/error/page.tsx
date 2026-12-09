import { Suspense } from "react";
import { AuthCard, AuthLink, AuthShell } from "@/components/auth/auth-ui";

type Props = { searchParams: Promise<{ error?: string }> };

async function ErrorMessage({ searchParams }: Props) {
  const { error } = await searchParams;
  return <>{error ? `Details: ${error}` : "An unknown error occurred."}</>;
}

export default function Page({ searchParams }: Props) {
  return (
    <AuthShell>
      <AuthCard
        eyebrow="Something went wrong"
        title="That link didn't work"
        description={
          <div className="flex flex-col gap-2">
            <p>It may have expired or already been used.</p>
            <p>
              <Suspense>
                <ErrorMessage searchParams={searchParams} />
              </Suspense>
            </p>
          </div>
        }
        footer={
          <>
            <AuthLink href="/auth/login">Log in</AuthLink> or{" "}
            <AuthLink href="/auth/forgot-password">get a new link</AuthLink>
          </>
        }
      />
    </AuthShell>
  );
}
