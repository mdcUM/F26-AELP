"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteTag, saveTag } from "@/app/admin/tags/actions";
import { TagColorPicker } from "@/components/admin/tags/tag-color-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { tagStyle } from "@/lib/tags/colors";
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

export function TagRow({ tag, usedColors }: { tag: Tag; usedColors: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<"view" | "edit" | "delete">("view");
  const [name, setName] = useState(tag.name);
  const [color, setColor] = useState(tag.color);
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
    if (result.warning) toast.warning(result.warning);
    setMode("view");
    router.refresh();
  }

  function saveEdit() {
    if (name.trim() === tag.name && color === tag.color) return cancelEdit();
    run(() => saveTag(tag.id, name, color), `Updated ${name.trim()}`);
  }

  function cancelEdit() {
    setName(tag.name);
    setColor(tag.color);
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
              saveEdit();
            }}
          >
            <div className="flex items-center gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Change color"
                    title="Change color"
                    style={{ backgroundColor: color }}
                    className="size-9 shrink-0 border border-foreground/30 outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                  />
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 rounded-none p-4 [&_*]:rounded-none">
                  <TagColorPicker value={color} onChange={setColor} usedColors={usedColors} />
                </PopoverContent>
              </Popover>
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
            </div>
            {error && <span className="text-xs text-destructive">{error}</span>}
          </form>
        ) : (
          <span style={tagStyle(tag)} className="px-2 py-0.5 text-xs font-medium">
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
        <div className="flex items-center justify-end gap-2">
          {mode === "edit" && (
            <>
              <Button
                size="sm"
                disabled={busy || !name.trim()}
                onClick={saveEdit}
                className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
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
                  : "Delete?"}
              </span>
              <Button
                size="sm"
                className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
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
                size="sm"
                variant="outline"
                aria-label={`Edit ${tag.name}`}
                onClick={() => setMode("edit")}
              >
                <Pencil />
                Edit
              </Button>
              <Button
                size="icon-sm"
                variant="outline"
                aria-label={`Delete ${tag.name}`}
                title="Delete"
                className="text-[#B92E36] hover:text-[#B92E36]"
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
