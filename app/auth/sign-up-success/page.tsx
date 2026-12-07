import { AuthCard, AuthLink, AuthShell } from "@/components/auth/auth-ui";

export default function Page() {
  return (
    <AuthShell>
      <AuthCard
        eyebrow="New editor"
        title="You're all set"
        description="Your account is ready. Log in with your email and the password you just created."
        footer={<AuthLink href="/auth/login">Go to log in</AuthLink>}
      />
    </AuthShell>
  );
}
