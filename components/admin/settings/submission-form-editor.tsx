"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveSubmissionForm } from "@/app/admin/settings/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { HiddenKey } from "@/lib/settings/options";
import {
  BUILT_INS,
  MAX_CATEGORIES,
  MAX_LABEL,
  MAX_OPTIONS,
  parseSubmissionOptions,
  type SubmissionOptions,
} from "@/lib/submission-options";

function OptionList({
  name,
  options,
  editable,
  onChange,
}: {
  name: string;
  options: string[];
  editable: boolean;
  onChange: (options: string[]) => void;
}) {
  const lastOption = useRef<HTMLInputElement>(null);
  return (
    <div className="grid gap-3 p-5">
      <div className="text-xs text-muted-foreground">
        {options.length} {options.length === 1 ? "option" : "options"}
      </div>
      <ol className="grid max-h-60 gap-2 overflow-y-auto p-1">
        {options.map((option, index) => (
          <li className="flex items-center gap-2" key={index}>
            <Input
              ref={index === options.length - 1 ? lastOption : null}
              aria-label={`${name} option ${index + 1}`}
              value={option}
              maxLength={MAX_LABEL}
              readOnly={!editable}
              placeholder="Option name"
              onChange={(event) =>
                onChange(options.map((item, i) => i === index ? event.target.value : item))
              }
            />
            {editable && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove ${option || `option ${index + 1}`} from ${name}`}
                title={options.length === 1 ? "Keep at least one option" : "Remove option"}
                disabled={options.length === 1}
                onClick={() => onChange(options.filter((_, i) => i !== index))}
              >
                <Trash2 />
              </Button>
            )}
          </li>
        ))}
      </ol>
      {editable && (
        <Button
          type="button"
          className="justify-self-start"
          variant="outline"
          disabled={options.length >= MAX_OPTIONS}
          onClick={() => {
            onChange([...options, ""]);
            requestAnimationFrame(() => lastOption.current?.focus());
          }}
        >
          <Plus /> Add option
        </Button>
      )}
    </div>
  );
}

export function SubmissionFormEditor({
  options,
  hidden,
  updatedAt,
  notice,
  canManage,
}: {
  options: SubmissionOptions;
  hidden: HiddenKey[];
  updatedAt: string | null;
  notice: string | null;
  canManage: boolean;
}) {
  const initial = {
    options,
    hidden: BUILT_INS.filter(({ id }) => hidden.includes(`form.${id}`)).map(({ id }) => id),
  };
  const [version, setVersion] = useState(updatedAt);
  const [saved, setSaved] = useState(initial);
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const parsed = parseSubmissionOptions(draft.options);
  const { categories } = draft.options;

  function setCategories(next: SubmissionOptions["categories"]) {
    setDraft({ ...draft, options: { ...draft.options, categories: next } });
  }

  async function save() {
    if (!parsed.ok || !canManage) return;
    setSaving(true);
    try {
      const result = await saveSubmissionForm(parsed.options, draft.hidden, version);
      if (!result.ok) return toast.error(result.message);
      const next = { ...draft, options: parsed.options };
      setVersion(result.updatedAt);
      setDraft(next);
      setSaved(next);
      toast.success("Submission form updated.");
    } catch {
      toast.error("Couldn’t save the submission form. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">Submission form</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Each visible dropdown requires an answer. Changes apply to new reports only.
            Company and description are always required. Manage contact details in{" "}
            <Link href="/admin/settings" className="underline">Settings</Link>.
          </p>
        </div>
        <Link href="/submit" target="_blank" className="inline-flex items-center gap-1 text-sm font-medium text-[#B92E36] hover:underline">
          View public form <ArrowUpRight className="size-4" />
        </Link>
      </div>

      {!version && !notice && (
        <p role="status" className="border bg-card p-4 text-sm">
          The public form is unavailable until a settings manager saves the initial configuration.
        </p>
      )}

      {!canManage && (
        <p role="status" className="border border-l-[3px] border-l-[#B92E36] bg-card p-4 text-sm">
          {notice || "You have read-only access to the submission form."}
        </p>
      )}

      <fieldset disabled={saving} className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
        <legend className="sr-only">Dropdown categories</legend>
        {BUILT_INS.map(({ id, label }) => {
          const shown = !draft.hidden.includes(id);
          return (
            <section key={id} aria-label={label} className="min-w-0 border bg-card">
              <div className="flex items-center justify-between gap-3 border-b p-5">
                <h2 className="font-medium">{label}</h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={shown}
                    disabled={!canManage}
                    onChange={() => setDraft({
                      ...draft,
                      hidden: shown ? [...draft.hidden, id] : draft.hidden.filter((key) => key !== id),
                    })}
                    className="size-4 accent-[#B92E36]"
                  />
                  Show on form
                </label>
              </div>
              <OptionList
                name={label}
                options={draft.options[id]}
                editable={canManage}
                onChange={(list) => setDraft({ ...draft, options: { ...draft.options, [id]: list } })}
              />
            </section>
          );
        })}

        {categories.map((category, index) => {
          const name = category.label.trim() || `Category ${index + 1}`;
          function update(changes: Partial<typeof category>) {
            setCategories(categories.map((item) => item.id === category.id ? { ...item, ...changes } : item));
          }
          return (
            <section key={category.id} aria-label={name} className="min-w-0 border bg-card">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b p-5">
                <label className="grid flex-1 gap-2 text-sm font-medium">
                  Category name
                  <Input
                    autoFocus={!saved.options.categories.some((item) => item.id === category.id)}
                    value={category.label}
                    maxLength={MAX_LABEL}
                    readOnly={!canManage}
                    placeholder="New category"
                    onChange={(event) => update({ label: event.target.value })}
                  />
                </label>
                {canManage && (
                  <Button
                    type="button"
                    variant="ghost"
                    className="text-[#B92E36]"
                    onClick={() => setCategories(categories.filter((item) => item.id !== category.id))}
                  >
                    <Trash2 /> Remove category
                  </Button>
                )}
              </div>
              <OptionList
                name={name}
                options={category.options}
                editable={canManage}
                onChange={(list) => update({ options: list })}
              />
            </section>
          );
        })}
      </fieldset>

      {canManage && (
        <div className="sticky bottom-0 flex flex-wrap items-center gap-3 border bg-card p-4">
          <Button
            type="button"
            variant="outline"
            disabled={saving || categories.length >= MAX_CATEGORIES}
            onClick={() => setCategories([...categories, { id: crypto.randomUUID(), label: "", options: [""] }])}
          >
            <Plus /> Add category
          </Button>
          <p role="status" className="flex-1 text-sm text-amber-700 dark:text-amber-400">
            {!parsed.ok ? parsed.message : dirty ? "Unsaved changes" : ""}
          </p>
          <Button type="button" variant="ghost" disabled={saving || !dirty} onClick={() => setDraft(saved)}>
            Discard changes
          </Button>
          <Button type="button" disabled={saving || (!dirty && !!version) || !parsed.ok} onClick={save}
            className="h-10 bg-[#B92E36] px-4 text-white hover:bg-[#A8262E]">
            {saving ? "Saving..." : version ? "Save changes" : "Initialize form"}
          </Button>
        </div>
      )}
    </div>
  );
}
