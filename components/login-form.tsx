"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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

function safeNext(next: string | null) {
  if (!next) return "/admin";
  try {
    const url = new URL(next, "http://local");
    return url.origin === "http://local" ? url.pathname + url.search + url.hash : "/admin";
  } catch {
    return "/admin";
  }
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error } = await createClient().auth.signInWithPassword({ email, password });
    if (error) {
      setError(
        /invalid login/i.test(error.message) ? "That email and password don't match." : error.message,
      );
      setIsLoading(false);
      return;
    }
    router.push(safeNext(searchParams.get("next")));
  }

  return (
    <AuthCard
      eyebrow="Editor sign in"
      title="Log in"
      description="Use the email the owner added you with."
      footer={
        <>
          New editor? <AuthLink href="/auth/sign-up">Set up your account</AuthLink>
        </>
      }
    >
      <form onSubmit={handleLogin} className="flex flex-col gap-5">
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
          <div className="flex items-center">
            <Label htmlFor="password">Password</Label>
            <Link
              href="/auth/forgot-password"
              className="ml-auto text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={authInputClass}
          />
        </div>
        <AuthError message={error} />
        <Button type="submit" className={authButtonClass} disabled={isLoading}>
          {isLoading ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </AuthCard>
  );
}
