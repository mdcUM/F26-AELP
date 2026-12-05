"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Crown, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PermissionPicker } from "@/components/admin/members/permission-picker";
import {
  removeMember,
  transferOwnership,
  updateEditorAccess,
  type MemberResult,
} from "@/app/admin/members/actions";
import { PERMISSION_GROUPS, type Permission } from "@/lib/admin/permissions";
import type { Member } from "@/lib/admin/members";

const redButton = "bg-[#c41f2c] text-white hover:bg-[#a51a25]";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function initials(member: Member) {
  const source = member.name ?? member.email;
  return source
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function MemberRow({
  member,
  isYou,
  canManage,
  canTransfer,
}: {
  member: Member;
  isYou: boolean;
  canManage: boolean;
  canTransfer: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<"view" | "edit" | "remove" | "transfer">("view");
  const [permissions, setPermissions] = useState<Permission[]>(member.permissions);
  const [busy, setBusy] = useState(false);
  const isOwner = member.role === "owner";
  const editable = canManage && !isOwner && !isYou;
  const display = member.name ?? member.email;

  async function run(action: () => Promise<MemberResult>, success: string) {
    setBusy(true);
    const result = await action();
    setBusy(false);
    if (!result.ok) {
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      toast.error(result.message);
      return;
    }
    toast.success(success);
    setMode("view");
    router.refresh();
  }

  return (
    <>
      <tr className="border-b transition-colors hover:bg-muted/30">
        <td className="px-4 py-3.5">
          <div className="flex items-center gap-3">
            {member.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={member.avatarUrl} alt="" className="size-9 rounded-full object-cover" />
            ) : (
              <span className="flex size-9 items-center justify-center rounded-full bg-muted text-xs font-medium">
                {initials(member)}
              </span>
            )}
            <div className="flex min-w-0 flex-col">
              <span className="truncate font-medium">
                {display}
                {isYou && <span className="ml-1.5 font-normal text-muted-foreground">(you)</span>}
              </span>
              {member.name && (
                <span className="truncate text-xs text-muted-foreground">{member.email}</span>
              )}
            </div>
          </div>
        </td>
        <td className="px-4 py-3.5">
          {isOwner ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-[#c41f2c]">
              <Crown className="size-3" />
              Owner
            </span>
          ) : (
            <span className="rounded-full border px-2.5 py-0.5 text-xs font-medium">Editor</span>
          )}
        </td>
        <td className="px-4 py-3.5">
          <AccessSummary member={member} />
        </td>
        <td className="px-4 py-3.5 whitespace-nowrap text-muted-foreground">
          {member.pending ? (
            <span className="text-amber-700">Invite pending</span>
          ) : (
            formatDate(member.lastSignIn!)
          )}
        </td>
        <td className="px-4 py-3.5">
          {editable && mode === "view" && (
            <div className="flex items-center justify-end gap-1">
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Edit access for ${display}`}
                title="Edit access"
                onClick={() => setMode("edit")}
              >
                <Pencil />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Remove ${display}`}
                title="Remove"
                className="text-[#c41f2c] hover:bg-red-50 hover:text-[#a51a25]"
                onClick={() => setMode("remove")}
              >
                <Trash2 />
              </Button>
            </div>
          )}
          {mode === "remove" && (
            <span className="flex items-center justify-end gap-2">
              <span className="text-xs whitespace-nowrap text-muted-foreground">
                Remove {display}?
              </span>
              <Button
                size="sm"
                variant="destructive"
                disabled={busy}
                onClick={() => run(() => removeMember(member.id), `Removed ${display}`)}
              >
                {busy ? "Removing..." : "Yes, remove"}
              </Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setMode("view")}>
                Cancel
              </Button>
            </span>
          )}
        </td>
      </tr>

      {(mode === "edit" || mode === "transfer") && (
        <tr className="border-b bg-muted/20">
          <td colSpan={5} className="px-4 py-5">
            <div className="flex flex-col gap-4">
              <PermissionPicker value={permissions} onChange={setPermissions} idPrefix={member.id} />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={busy}
                    className={redButton}
                    onClick={() =>
                      run(() => updateEditorAccess(member.id, permissions), `Updated ${display}'s access`)
                    }
                  >
                    {busy && mode === "edit" ? "Saving..." : "Save access"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      setPermissions(member.permissions);
                      setMode("view");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
                {!canTransfer ? null : mode === "transfer" ? (
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    Make {display} the owner? You&apos;ll become an editor with full access.
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy}
                      onClick={() =>
                        run(() => transferOwnership(member.id), `${display} is now the owner`)
                      }
                    >
                      Yes, transfer
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy} onClick={() => setMode("edit")}>
                      Cancel
                    </Button>
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-muted-foreground"
                    disabled={busy || member.pending}
                    title={member.pending ? "They need to accept their invite first" : undefined}
                    onClick={() => setMode("transfer")}
                  >
                    <Crown />
                    Make owner
                  </Button>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function AccessSummary({ member }: { member: Member }) {
  if (member.role === "owner") {
    return <span className="text-muted-foreground">Everything</span>;
  }
  const groups = PERMISSION_GROUPS.map((group) => ({
    group,
    granted: group.permissions.filter((p) => member.permissions.includes(p.key)),
  })).filter((g) => g.granted.length > 0);

  if (groups.length === 0) return <span className="text-amber-700">No access yet</span>;

  return (
    <div className="flex flex-wrap gap-1.5">
      {groups.map(({ group, granted }) => (
        <span
          key={group.page}
          title={granted.map((p) => p.label).join(", ")}
          className="rounded-md bg-muted px-2 py-0.5 text-xs"
        >
          {group.label}
          <span className="ml-1 text-muted-foreground">
            {granted.length === group.permissions.length ? "· Full" : granted.length === 1 ? "· View" : `· ${granted.length}/${group.permissions.length}`}
          </span>
        </span>
      ))}
    </div>
  );
}
