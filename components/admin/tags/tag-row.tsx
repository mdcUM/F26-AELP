"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteTag, saveTag } from "@/app/admin/tags/actions";
import { tagColor } from "@/lib/entries/tag-colors";
import { slugifyTag, TAG_NAME_MAX } from "@/lib/tags/validation";
import type { TagRow as Tag } from "@/lib/tags/queries";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function TagRow({ tag }: { tag: Tag }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [name, setName] = useState(tag.name);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(action: () => ReturnType<typeof saveTag>, success: string) {
    setBusy(true);
    setError(null);
    const result = await action();
    setBusy(false);
    if (!result.ok) {
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      if (mode === "edit") setError(result.message);
      else toast.error(result.message);
      return;
    }
    toast.success(success);
    setMode("view");
    router.refresh();
  }

  function cancelEdit() {
    setName(tag.name);
    setError(null);
    setMode("view");
  }

  return (
    <tr className="border-b transition-colors last:border-0 hover:bg-muted/30">
      <td className="px-4 py-3.5">
        {mode === "edit" ? (
          <form
            className="flex flex-col gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (name.trim() === tag.name) return cancelEdit();
              run(() => saveTag(tag.id, name), `Renamed to ${name.trim()}`);
            }}
          >
            <Input
              autoFocus
              value={name}
              maxLength={TAG_NAME_MAX}
              aria-label="Tag name"
              aria-invalid={Boolean(error)}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && cancelEdit()}
              className="h-9 max-w-64"
            />
            {error && <span className="text-xs text-destructive">{error}</span>}
          </form>
        ) : (
          <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${tagColor(tag.id)}`}>
            {tag.name}
          </span>
        )}
      </td>
      <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
        {mode === "edit" ? slugifyTag(name) || "—" : tag.slug}
      </td>
      <td className="px-4 py-3.5 tabular-nums">
        {tag.entryCount > 0 ? (
          <Link href={`/admin/entries?tag=${tag.id}`} className="hover:underline">
            {tag.entryCount}
          </Link>
        ) : (
          <span className="text-muted-foreground">0</span>
        )}
      </td>
      <td className="px-4 py-3.5 whitespace-nowrap">{formatDate(tag.createdAt)}</td>
      <td className="px-4 py-3.5">
        <div className="flex items-center justify-end gap-1">
          {mode === "edit" && (
            <>
              <Button
                size="sm"
                disabled={busy || !name.trim()}
                onClick={() =>
                  name.trim() === tag.name
                    ? cancelEdit()
                    : run(() => saveTag(tag.id, name), `Renamed to ${name.trim()}`)
                }
                className="bg-[#c41f2c] text-white hover:bg-[#a51a25]"
              >
                {busy ? "Saving..." : "Save"}
              </Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={cancelEdit}>
                Cancel
              </Button>
            </>
          )}
          {mode === "delete" && (
            <span className="flex items-center gap-2">
              <span className="text-xs whitespace-nowrap text-muted-foreground">
                {tag.entryCount > 0
                  ? `Remove from ${tag.entryCount} ${tag.entryCount === 1 ? "entry" : "entries"}?`
                  : `Delete ${tag.name}?`}
              </span>
              <Button
                size="sm"
                variant="destructive"
                disabled={busy}
                onClick={() => run(() => deleteTag(tag.id), `Deleted ${tag.name}`)}
              >
                {busy ? "Deleting..." : "Yes, delete"}
              </Button>
              <Button size="sm" variant="outline" disabled={busy} onClick={() => setMode("view")}>
                Cancel
              </Button>
            </span>
          )}
          {mode === "view" && (
            <>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Edit ${tag.name}`}
                title="Edit"
                onClick={() => setMode("edit")}
              >
                <Pencil />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Delete ${tag.name}`}
                title="Delete"
                className="text-[#c41f2c] hover:bg-red-50 hover:text-[#a51a25]"
                onClick={() => setMode("delete")}
              >
                <Trash2 />
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}
