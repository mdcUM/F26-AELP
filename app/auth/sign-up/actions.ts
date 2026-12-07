"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type SignUpResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "not-invited" | "already-set-up" | "error"; message: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 8;

export async function finishSignUp(email: string, password: string): Promise<SignUpResult> {
  const address = email.trim().toLowerCase();
  if (!EMAIL.test(address)) return { ok: false, reason: "invalid", message: "Enter a valid email address." };
  if (password.length < MIN_PASSWORD) {
    return { ok: false, reason: "invalid", message: `Use at least ${MIN_PASSWORD} characters.` };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
  if (error) return { ok: false, reason: "error", message: error.message };

  const user = data.users.find((u) => u.email?.toLowerCase() === address);
  if (!user) {
    return {
      ok: false,
      reason: "not-invited",
      message: "This email hasn't been set up yet. Ask the owner to add you from the Members page.",
    };
  }
  if (user.app_metadata?.setup !== "pending") {
    return {
      ok: false,
      reason: "already-set-up",
      message: "This email already has an account. Log in instead.",
    };
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(user.id, {
    password,
    email_confirm: true,
    app_metadata: { ...user.app_metadata, setup: "done" },
  });
  if (updateError) return { ok: false, reason: "error", message: updateError.message };

  const { error: signInError } = await (await createClient()).auth.signInWithPassword({
    email: address,
    password,
  });
  if (signInError) return { ok: false, reason: "error", message: signInError.message };

  return { ok: true };
}
