"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { Switch } from "radix-ui";
import { toast } from "sonner";
import { saveSettings } from "@/app/admin/settings/actions";
import { Button } from "@/components/ui/button";
import { SETTING_GROUPS, type HiddenKey } from "@/lib/settings/options";

export function SettingsForm({
  initialHidden,
  initialVersion,
  notice,
  canManage,
}: {
  initialHidden: HiddenKey[];
  initialVersion: string | null;
  /** Why the settings can't be changed right now. */
  notice: string | null;
  canManage: boolean;
}) {
  const router = useRouter();
  const [version, setVersion] = useState(initialVersion);
  const [saved, setSaved] = useState(initialHidden);
  const [hidden, setHidden] = useState(initialHidden);
  const [saving, setSaving] = useState(false);
  const dirty = hidden.length !== saved.length || hidden.some((key) => !saved.includes(key));

  async function handleSave() {
    setSaving(true);
    try {
      const result = await saveSettings(hidden, version);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      setVersion(result.updatedAt);
      setSaved(hidden);
      toast.success("Settings saved. The public site is updated.");
      router.refresh();
    } catch {
      toast.error("Couldn't save. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Choose what visitors see on the public site. Turning something off only hides it.
            Nothing is deleted.
          </p>
        </div>
        {canManage && (
          <div className="flex items-center gap-3">
            {dirty && <span className="text-sm text-amber-700">Unsaved changes</span>}
            <Button
              type="button"
              disabled={!dirty || saving}
              onClick={handleSave}
              className="h-10 bg-[#B92E36] px-4 text-white hover:bg-[#A8262E]"
            >
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        )}
      </div>

      {notice && (
        <p role="status" className="border border-l-[3px] border-l-[#B92E36] bg-card p-4 text-sm">
          {notice}
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
        {SETTING_GROUPS.map((group) => (
          <section
            key={group.id}
            aria-labelledby={group.id}
            className={`border bg-card ${group.id === "form" ? "lg:row-span-2" : ""}`}
          >
            <div className="flex items-start justify-between gap-4 border-b p-5">
              <div className="flex flex-col gap-1">
                <h2 id={group.id} className="font-medium">
                  {group.title}
                </h2>
                <p className="text-sm text-muted-foreground">{group.description}</p>
              </div>
              <Link
                href={group.href}
                target="_blank"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-[#B92E36] hover:underline"
              >
                {group.linkLabel} <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <ul>
              {group.options.map((option) => {
                const shown = !hidden.includes(option.key);
                return (
                  <li key={option.key} className="border-b last:border-b-0">
                    <label
                      htmlFor={option.key}
                      className={`flex items-center justify-between gap-4 px-5 py-3.5 ${canManage ? "cursor-pointer hover:bg-muted/40" : ""}`}
                    >
                      <span className="text-sm">
                        <span className="font-medium">{option.label}</span>
                        {"hint" in option && (
                          <span className="block text-xs text-muted-foreground">{option.hint}</span>
                        )}
                      </span>
                      <span className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                        <span aria-hidden>{shown ? "Shown" : "Hidden"}</span>
                        <Switch.Root
                          id={option.key}
                          checked={shown}
                          disabled={!canManage || saving}
                          onCheckedChange={(on) =>
                            setHidden((prev) =>
                              on ? prev.filter((key) => key !== option.key) : [...prev, option.key],
                            )
                          }
                          className="h-5 w-9 bg-muted-foreground/40 p-0.5 transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 data-[state=checked]:bg-[#B92E36]"
                        >
                          <Switch.Thumb className="block size-4 bg-white transition-transform data-[state=checked]:translate-x-4" />
                        </Switch.Root>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            {"note" in group && (
              <p className="border-t bg-muted/40 px-5 py-3 text-xs text-muted-foreground">
                {group.note}
              </p>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
