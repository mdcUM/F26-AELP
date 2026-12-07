import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { readAccess, type Permission } from "@/lib/admin/permissions";

export const getAccess = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { role, permissions } = readAccess(data.user.app_metadata);
  return {
    user: data.user,
    role,
    permissions,
    can: (permission: Permission) => permissions.includes(permission),
  };
});

export type AccessDenied = { ok: false; message: string; sessionExpired?: boolean };

export async function checkPermission(permission: Permission | "owner"): Promise<AccessDenied | null> {
  const access = await getAccess();
  if (!access) return { ok: false, sessionExpired: true, message: "Your session expired. Sign in again." };
  const allowed = permission === "owner" ? access.role === "owner" : access.can(permission);
  return allowed ? null : { ok: false, message: "You don't have permission to do that." };
}
