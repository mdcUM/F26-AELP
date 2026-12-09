import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-ui";
import { LoginForm } from "@/components/login-form";

export default function Page() {
  return (
    <AuthShell>
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
