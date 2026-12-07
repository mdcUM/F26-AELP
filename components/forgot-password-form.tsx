"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AuthCard,
  AuthError,
  AuthLink,
  authButtonClass,
  authInputClass,
} from "@/components/auth/auth-ui";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    // This URL must be in the allowed redirect URLs in the Supabase dashboard.
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/update-password`,
    });
    setIsLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSuccess(true);
  }

  const footer = (
    <>
      Remembered it? <AuthLink href="/auth/login">Log in</AuthLink>
    </>
  );

  if (success) {
    return (
      <AuthCard
        eyebrow="Password reset"
        title="Check your email"
        description={`If ${email} has an editor account, we sent it a link to choose a new password.`}
        footer={footer}
      />
    );
  }

  return (
    <AuthCard
      eyebrow="Password reset"
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to choose a new one."
      footer={footer}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.org"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={authInputClass}
          />
        </div>
        <AuthError message={error} />
        <Button type="submit" className={authButtonClass} disabled={isLoading}>
          {isLoading ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </AuthCard>
  );
}
