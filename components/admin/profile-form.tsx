"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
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
  canvas.getContext("2d")!.drawImage(bitmap, (size - width) / 2, (size - height) / 2, width, height);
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
  const [busy, setBusy] = useState<"name" | "avatar" | null>(null);

  async function run(kind: "name" | "avatar", action: () => Promise<ProfileResult>, success: string) {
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
    <div className="flex max-w-2xl flex-col gap-6">
      <Card className="[--card-spacing:--spacing(6)]">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Profile picture</CardTitle>
          <CardDescription>Shown next to your name in the admin.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-5">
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
        </CardContent>
      </Card>

      <Card className="[--card-spacing:--spacing(6)]">
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Your details</CardTitle>
        </CardHeader>
        <CardContent>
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
              className="h-10 self-start bg-[#c41f2c] px-5 text-white hover:bg-[#a51a25]"
              disabled={busy !== null || draftName.trim() === name}
            >
              {busy === "name" ? "Saving..." : "Save"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
