"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PermissionPicker } from "@/components/admin/members/permission-picker";
import { inviteEditor } from "@/app/admin/members/actions";
import { DEFAULT_PERMISSIONS, type Permission } from "@/lib/admin/permissions";

const redButton = "bg-[#c41f2c] text-white hover:bg-[#a51a25]";

export function InviteEditor() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [permissions, setPermissions] = useState<Permission[]>(DEFAULT_PERMISSIONS);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  function close() {
    setOpen(false);
    setEmail("");
    setPermissions(DEFAULT_PERMISSIONS);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(null);
    const result = await inviteEditor(email, permissions);
    setSending(false);
    if (!result.ok) {
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setError(result.message);
      return;
    }
    toast.success(`Invite sent to ${email.trim()}`);
    close();
    router.refresh();
  }

  if (!open) {
    return (
      <Button onClick={() => setOpen(true)} className={`h-10 shrink-0 gap-1.5 px-4 ${redButton}`}>
        <Plus className="size-4" />
        Invite editor
      </Button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex w-full flex-col gap-5 rounded-xl border bg-card p-6"
    >
      <div>
        <h2 className="text-lg font-semibold">Invite an editor</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          They&apos;ll get an email, or they can go to the Sign up page, enter this email, and choose
          their own password. You won&apos;t see it.
        </p>
      </div>
      <div className="grid max-w-md gap-2">
        <label htmlFor="invite-email" className="text-sm font-medium">
          Email <span className="text-destructive">*</span>
        </label>
        <Input
          id="invite-email"
          type="email"
          autoFocus
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="name@example.org"
          aria-invalid={Boolean(error)}
          className="h-10"
        />
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
      <div className="flex flex-col gap-3">
        <span className="text-sm font-medium">Permissions</span>
        <PermissionPicker value={permissions} onChange={setPermissions} idPrefix="invite" />
      </div>
      <div className="flex gap-2">
        <Button type="submit" disabled={sending || !email.trim()} className={redButton}>
          {sending ? "Sending..." : "Send invite"}
        </Button>
        <Button type="button" variant="outline" onClick={close}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
