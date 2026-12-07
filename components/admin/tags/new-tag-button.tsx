"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { saveTag } from "@/app/admin/tags/actions";
import { slugifyTag, TAG_NAME_MAX } from "@/lib/tags/validation";

export function NewTagButton() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const result = await saveTag(null, name);
    setSaving(false);
    if (!result.ok) {
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      setError(result.message);
      return;
    }
    toast.success(`Added ${name.trim()}`);
    setName("");
    setOpen(false);
    router.refresh();
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <PopoverTrigger asChild>
        <Button className="h-10 shrink-0 gap-1.5 bg-[#B92E36] px-4 text-white hover:bg-[#A8262E]">
          <Plus className="size-4" />
          New tag
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="rounded-none [&_*]:rounded-none w-80 p-4">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          <label htmlFor="new-tag-name" className="text-sm font-medium">
            Tag name <span className="text-destructive">*</span>
          </label>
          <Input
            id="new-tag-name"
            autoFocus
            value={name}
            maxLength={TAG_NAME_MAX}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Kids and safety"
            aria-invalid={Boolean(error)}
            className="h-10"
          />
          {error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : (
            name.trim() && (
              <p className="text-xs text-muted-foreground">Slug: {slugifyTag(name) || "—"}</p>
            )
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving || !name.trim()}
              className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
            >
              {saving ? "Adding..." : "Add tag"}
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
