"use server";

import { revalidatePath } from "next/cache";
import { ownerIds } from "@/lib/admin/owners";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export type ProfileResult = { ok: true } | { ok: false; message: string };

const BUCKET = "avatars";
const MAX_BYTES = 1024 * 1024;
const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/png": "png",
  "image/jpeg": "jpg",
};

async function signedInUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function avatarStorage() {
  return createAdminClient().storage.from(BUCKET);
}

async function removeAvatarFiles(userId: string, keep?: string) {
  const storage = avatarStorage();
  const { data } = await storage.list(userId);
  const old = (data ?? []).map((f) => `${userId}/${f.name}`).filter((path) => path !== keep);
  if (old.length > 0) await storage.remove(old);
}

export async function updateName(name: string): Promise<ProfileResult> {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, message: "Add your name." };
  if (trimmed.length > 80) return { ok: false, message: "Keep your name under 80 characters." };

  const { supabase, user } = await signedInUser();
  if (!user) return { ok: false, message: "Your session expired. Sign in again." };

  const { error } = await supabase.auth.updateUser({ data: { full_name: trimmed } });
  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function uploadAvatar(formData: FormData): Promise<ProfileResult> {
  const file = formData.get("avatar");
  if (!(file instanceof File)) return { ok: false, message: "Choose an image to upload." };

  const ext = EXTENSIONS[file.type];
  if (!ext) return { ok: false, message: "Use a PNG, JPEG, or WebP image." };
  if (file.size > MAX_BYTES) return { ok: false, message: "That image is too large." };

  const { supabase, user } = await signedInUser();
  if (!user) return { ok: false, message: "Your session expired. Sign in again." };

  const storage = avatarStorage();
  const path = `${user.id}/${Date.now()}.${ext}`;
  const { error: uploadError } = await storage.upload(path, file, { contentType: file.type });
  if (uploadError) {
    return {
      ok: false,
      message: /not found/i.test(uploadError.message)
        ? 'Profile pictures aren\'t set up yet: the "avatars" storage bucket is missing in Supabase.'
        : uploadError.message,
    };
  }

  const { publicUrl } = storage.getPublicUrl(path).data;
  const { error } = await supabase.auth.updateUser({ data: { avatar_url: publicUrl } });
  if (error) {
    await storage.remove([path]);
    return { ok: false, message: error.message };
  }

  await removeAvatarFiles(user.id, path);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function removeAvatar(): Promise<ProfileResult> {
  const { supabase, user } = await signedInUser();
  if (!user) return { ok: false, message: "Your session expired. Sign in again." };

  const { error } = await supabase.auth.updateUser({ data: { avatar_url: null } });
  if (error) return { ok: false, message: error.message };

  await removeAvatarFiles(user.id);
  revalidatePath("/admin", "layout");
  return { ok: true };
}

export async function deleteAccount(): Promise<ProfileResult> {
  const { supabase, user } = await signedInUser();
  if (!user) return { ok: false, message: "Your session expired. Sign in again." };
  if (user.app_metadata?.role === "owner") {
    const owners = await ownerIds();
    if ("error" in owners) return { ok: false, message: owners.error };
    if (owners.filter((id) => id !== user.id).length === 0) {
      return {
        ok: false,
        message: "You're the only owner, so this account can't be deleted. Make someone else an owner first.",
      };
    }
  }

  await removeAvatarFiles(user.id);
  const { error } = await createAdminClient().auth.admin.deleteUser(user.id);
  if (error) return { ok: false, message: error.message };

  await supabase.auth.signOut();
  return { ok: true };
}
