"use server";

import { headers } from "next/headers";
import type { User } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAccess } from "@/lib/admin/access";
import { ALL_PERMISSIONS, cleanPermissions, readAccess } from "@/lib/admin/permissions";
import { ownerIds } from "@/lib/admin/owners";

export type MemberResult = { ok: true } | { ok: false; message: string; sessionExpired?: boolean };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_EXPIRED = {
  ok: false,
  sessionExpired: true,
  message: "Your session expired. Sign in again.",
} as const;

async function manager() {
  const access = await getAccess();
  if (!access) return { denied: SESSION_EXPIRED } as const;
  if (!access.can("members.manage")) {
    return { denied: { ok: false, message: "You don't have permission to do that." } } as const;
  }
  return { access } as const;
}

async function editorTarget(userId: string, selfId: string) {
  if (userId === selfId) return { error: "You can't change your own access." } as const;
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);
  if (error || !data.user) return { error: "That member no longer exists." } as const;
  if (readAccess(data.user.app_metadata).role === "owner") {
    return { error: "An owner's access can't be changed. Change them to an editor first." } as const;
  }
  return { supabase } as const;
}

function done(): MemberResult {
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function inviteEditor(email: string, permissions: string[]): Promise<MemberResult> {
  const { denied } = await manager();
  if (denied) return denied;

  const address = email.trim().toLowerCase();
  if (!EMAIL.test(address)) return { ok: false, message: "Enter a valid email address." };

  const origin = (await headers()).get("origin") ?? "";
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(address, {
    redirectTo: `${origin}/auth/sign-up`,
  });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return { ok: false, message: exists ? "Someone with this email is already a member." : error.message };
  }

  const { error: accessError } = await supabase.auth.admin.updateUserById(data.user.id, {
    app_metadata: { role: "editor", permissions: cleanPermissions(permissions), setup: "pending" },
  });
  if (accessError) return { ok: false, message: accessError.message };

  return done();
}

export async function updateEditorAccess(userId: string, permissions: string[]): Promise<MemberResult> {
  const { denied, access } = await manager();
  if (denied) return denied;

  const target = await editorTarget(userId, access.user.id);
  if ("error" in target) return { ok: false, message: target.error! };

  const { error } = await target.supabase.auth.admin.updateUserById(userId, {
    app_metadata: { role: "editor", permissions: cleanPermissions(permissions) },
  });
  if (error) return { ok: false, message: error.message };
  return done();
}

export async function removeMember(userId: string): Promise<MemberResult> {
  const { denied, access } = await manager();
  if (denied) return denied;

  const target = await editorTarget(userId, access.user.id);
  if ("error" in target) return { ok: false, message: target.error! };

  const { error } = await target.supabase.auth.admin.deleteUser(userId);
  if (error) return { ok: false, message: error.message };
  return done();
}

export async function transferOwnership(userId: string): Promise<MemberResult> {
  const access = await getAccess();
  if (!access) return SESSION_EXPIRED;
  if (access.role !== "owner") return { ok: false, message: "Only an owner can do that." };
  if (userId === access.user.id) return { ok: false, message: "You can't transfer ownership to yourself." };

  const supabase = createAdminClient();
  const { data, error: targetError } = await supabase.auth.admin.getUserById(userId);
  if (targetError || !data.user) return { ok: false, message: "That member no longer exists." };

  const { role: targetRole, permissions: targetPermissions } = readAccess(data.user.app_metadata);
  const targetIsOwner = targetRole === "owner";
  if (!targetIsOwner) {
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      app_metadata: { role: "owner", permissions: [] },
    });
    if (error) return { ok: false, message: error.message };
  }

  const { error: demoteError } = await supabase.auth.admin.updateUserById(access.user.id, {
    app_metadata: { role: "editor", permissions: ALL_PERMISSIONS },
  });
  if (demoteError) {
    if (!targetIsOwner) {
      const { error: rollbackError } = await supabase.auth.admin.updateUserById(userId, {
        app_metadata: { role: "editor", permissions: targetPermissions },
      });
      if (!rollbackError) return { ok: false, message: demoteError.message };

      return {
        ok: false,
        message: `${demoteError.message} Ownership rollback also failed: ${rollbackError.message}. Retry the transfer to finish.`,
      };
    }

    return {
      ok: false,
      message: `${demoteError.message} The target is now an owner; retry the transfer to finish.`,
    };
  }
  return done();
}

/** Called by an owner. Only owners can add or remove owners. */
type OwnerTarget =
  | { denied: MemberResult }
  | { supabase: ReturnType<typeof createAdminClient>; target: User };

async function ownerAction(userId: string): Promise<OwnerTarget> {
  const access = await getAccess();
  if (!access) return { denied: SESSION_EXPIRED } as const;
  if (access.role !== "owner") {
    return { denied: { ok: false, message: "Only an owner can do that." } } as const;
  }
  if (userId === access.user.id) {
    return { denied: { ok: false, message: "You can't change your own role." } } as const;
  }
  const supabase = createAdminClient();
  const { data, error } = await supabase.auth.admin.getUserById(userId);
  if (error || !data.user) {
    return { denied: { ok: false, message: "That member no longer exists." } } as const;
  }
  return { supabase, target: data.user } as const;
}

/** Adds another owner. The person making the change stays an owner too. */
export async function makeOwner(userId: string): Promise<MemberResult> {
  const result = await ownerAction(userId);
  if ("denied" in result) return result.denied;
  const { supabase, target } = result;

  if (target.app_metadata?.setup === "pending") {
    return { ok: false, message: "They need to accept their invite first." };
  }
  if (readAccess(target.app_metadata).role === "owner") return done();

  const { error } = await supabase.auth.admin.updateUserById(userId, {
    app_metadata: { role: "owner", permissions: [] },
  });
  if (error) return { ok: false, message: error.message };
  return done();
}

/** Changes another owner back to an editor with full access. */
export async function removeOwner(userId: string): Promise<MemberResult> {
  const result = await ownerAction(userId);
  if ("denied" in result) return result.denied;
  const { supabase, target } = result;
  if (readAccess(target.app_metadata).role !== "owner") return done();

  const { error } = await supabase.auth.admin.updateUserById(userId, {
    app_metadata: { role: "editor", permissions: ALL_PERMISSIONS },
  });
  if (error) return { ok: false, message: error.message };

  // Two owners removing each other at the same moment could leave nobody in charge.
  const owners = await ownerIds();
  if (!("error" in owners) && owners.length === 0) {
    await supabase.auth.admin.updateUserById(userId, {
      app_metadata: { role: "owner", permissions: [] },
    });
    return { ok: false, message: "The site needs at least one owner. Nothing was changed." };
  }
  return done();
}
