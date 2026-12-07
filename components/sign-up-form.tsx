"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { finishSignUp, type SignUpResult } from "@/app/auth/sign-up/actions";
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

const MIN_PASSWORD = 8;

export function SignUpForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [problem, setProblem] = useState<Exclude<SignUpResult, { ok: true }> | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  function fail(message: string) {
    setProblem({ ok: false, reason: "invalid", message });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setProblem(null);
    if (password.length < MIN_PASSWORD) return fail(`Use at least ${MIN_PASSWORD} characters.`);
    if (password !== repeatPassword) return fail("The passwords don't match.");

    setIsLoading(true);
    const result = await finishSignUp(email, password);
    if (!result.ok) {
      setProblem(result);
      setIsLoading(false);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <AuthCard
      eyebrow="New editor"
      title="Set up your account"
      description="Use the email the owner added you with, then choose a password."
      footer={
        <>
          Already set up? <AuthLink href="/auth/login">Log in</AuthLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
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
        <div className="grid gap-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
          />
          <p className="text-xs text-muted-foreground">At least {MIN_PASSWORD} characters.</p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="repeat-password">Confirm password</Label>
          <Input
            id="repeat-password"
            type="password"
            autoComplete="new-password"
            required
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            className={authInputClass}
          />
        </div>
        {problem && (
          <div className="flex flex-col gap-1">
            <AuthError message={problem.message} />
            {problem.reason === "already-set-up" && (
              <p className="text-sm">
                <AuthLink href="/auth/login">Log in</AuthLink> or{" "}
                <AuthLink href="/auth/forgot-password">reset your password</AuthLink>
              </p>
            )}
          </div>
        )}
        <Button type="submit" className={authButtonClass} disabled={isLoading || !email.trim()}>
          {isLoading ? "Setting up..." : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
