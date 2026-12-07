"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import {
  deleteAccount,
  removeAvatar,
  updateName,
  uploadAvatar,
  type ProfileResult,
} from "@/app/admin/profile/actions";
import { UserAvatar } from "./user-avatar";

type Props = {
  name: string;
  email: string;
  avatarUrl: string | null;
};

async function shrinkImage(file: File, size = 256): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const scale = Math.max(size / bitmap.width, size / bitmap.height);
  const width = bitmap.width * scale;
  const height = bitmap.height * scale;
  canvas
    .getContext("2d")!
    .drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not read that image."))),
      "image/webp",
      0.9,
    ),
  );
}

export function ProfileForm({ name, email, avatarUrl }: Props) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [draftName, setDraftName] = useState(name);
  const [busy, setBusy] = useState<"name" | "avatar" | "signout" | "delete" | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  async function signOut() {
    setBusy("signout");
    await createClient().auth.signOut();
    router.push("/auth/login");
  }

  async function confirmDelete() {
    setBusy("delete");
    const result = await deleteAccount();
    if (!result.ok) {
      setBusy(null);
      setConfirmOpen(false);
      toast.error(result.message);
      return;
    }
    toast.success("Your account was deleted.");
    router.push("/auth/login");
  }

  async function run(
    kind: "name" | "avatar",
    action: () => Promise<ProfileResult>,
    success: string,
  ) {
    setBusy(kind);
    try {
      const result = await action();
      if (result.ok) {
        toast.success(success);
        router.refresh();
      } else {
        toast.error(result.message);
      }
    } catch {
      toast.error("Something went wrong. Try again.");
    } finally {
      setBusy(null);
    }
  }

  async function onFileChosen(file: File | undefined) {
    if (fileInput.current) fileInput.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file.");
      return;
    }

    await run(
      "avatar",
      async () => {
        const image = await shrinkImage(file);
        const formData = new FormData();
        formData.append("avatar", new File([image], "avatar", { type: image.type }));
        return uploadAvatar(formData);
      },
      "Profile picture updated.",
    );
  }

  return (
    <div className="flex max-w-2xl flex-col gap-8">
      <Section title="Profile picture" description="Shown next to your name in the admin.">
        <div className="flex items-center gap-5">
          <UserAvatar name={draftName || email} avatarUrl={avatarUrl} size={80} />
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={busy !== null}
              onClick={() => fileInput.current?.click()}
            >
              {busy === "avatar" ? "Uploading..." : avatarUrl ? "Change photo" : "Upload photo"}
            </Button>
            {avatarUrl && (
              <Button
                type="button"
                variant="ghost"
                className="h-10 text-muted-foreground"
                disabled={busy !== null}
                onClick={() => run("avatar", removeAvatar, "Profile picture removed.")}
              >
                Remove
              </Button>
            )}
            <input
              ref={fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => onFileChosen(e.target.files?.[0])}
            />
          </div>
        </div>
      </Section>

      <Section title="Your details">
        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            run("name", () => updateName(draftName), "Name saved.");
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              className="h-10 px-3"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" className="h-10 px-3" value={email} readOnly disabled />
            <p className="text-xs text-muted-foreground">
              Your email is used to sign in and can&apos;t be changed here.
            </p>
          </div>
          <Button
            type="submit"
            className="h-10 self-start bg-[#B92E36] px-5 text-white hover:bg-[#A8262E]"
            disabled={busy !== null || draftName.trim() === name}
          >
            {busy === "name" ? "Saving..." : "Save"}
          </Button>
        </form>
      </Section>

      <Section title="Account">
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Sign out</p>
              <p className="text-sm text-muted-foreground">Sign out of the admin on this device.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="h-10"
              disabled={busy !== null}
              onClick={signOut}
            >
              {busy === "signout" ? "Signing out..." : "Sign out"}
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-destructive">Delete account</p>
              <p className="text-sm text-muted-foreground">
                Permanently remove your login and profile picture. This can&apos;t be undone.
              </p>
            </div>
            <AlertDialog
              open={confirmOpen}
              onOpenChange={(open) => busy !== "delete" && setConfirmOpen(open)}
            >
              <AlertDialogTrigger asChild>
                <Button
                  type="button"
                  variant="destructive"
                  className="h-10"
                  disabled={busy !== null}
                >
                  Delete account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-none [&_*]:rounded-none">
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This permanently deletes the login for {email}. You&apos;ll be signed out and
                    won&apos;t be able to sign back in unless you&apos;re invited again.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel disabled={busy === "delete"}>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    variant="destructive"
                    disabled={busy === "delete"}
                    onClick={(e) => {
                      e.preventDefault();
                      confirmDelete();
                    }}
                  >
                    {busy === "delete" ? "Deleting..." : "Delete account"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-5 border-t pt-8 first:border-t-0 first:pt-0">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}
