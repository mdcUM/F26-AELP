"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveEntry } from "@/app/admin/entries/actions";
import { validateEntry, type EntryErrors } from "@/lib/entries/validation";
import type { CompanyOption, EntryInput, EntryStatus, Tag } from "@/lib/types";
import { EntryCompaniesIssues } from "./entry-companies-issues";
import { EntryDetailsForm } from "./entry-details-form";
import { EntryLivePreview } from "./entry-live-preview";
import { EntryPublicationPanel } from "./entry-publication-panel";
import { StatusBadge } from "./status-badge";

type Props = {
  entryId: number | null;
  initialEntry: EntryInput;
  initialStatus: EntryStatus;
  companyOptions: CompanyOption[];
  tagOptions: Tag[];
};

export function EntryEditor({
  entryId,
  initialEntry,
  initialStatus,
  companyOptions,
  tagOptions,
}: Props) {
  const router = useRouter();
  const [entry, setEntry] = useState(initialEntry);
  const [status, setStatus] = useState(initialStatus);
  const [errors, setErrors] = useState<EntryErrors>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function update<K extends keyof EntryInput>(key: K, value: EntryInput[K]) {
    setEntry({ ...entry, [key]: value });
  }

  async function save(newStatus: EntryStatus) {
    const clientErrors = validateEntry(entry, newStatus);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      setMessage("Fix the highlighted fields.");
      return;
    }

    setSaving(true);
    const result = await saveEntry(entryId, entry, newStatus);
    setSaving(false);

    if (!result.ok) {
      setErrors(result.errors ?? {});
      setMessage(result.message ?? "Fix the highlighted fields.");
      return;
    }

    setStatus(newStatus);
    setMessage(newStatus === "published" ? "Published." : "Draft saved.");
    if (entryId) router.refresh();
    else router.push(`/admin/entries/${result.id}`);
  }

  const title = entry.headline || "New entry";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <p className="text-xs text-muted-foreground">
          <Link href="/admin/entries" className="hover:text-foreground hover:underline">
            Entries
          </Link>{" "}
          / {title}
        </p>
        <div className="flex items-start justify-between gap-4">
          <h1 className="min-w-0 text-3xl font-semibold tracking-tight [overflow-wrap:anywhere]">
            {title}
          </h1>
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
        <div className="flex flex-col gap-6">
          <EntryDetailsForm entry={entry} errors={errors} onChange={update} />
          <EntryCompaniesIssues
            companyId={entry.company_id}
            isPinned={entry.is_pinned}
            tagIds={entry.tag_ids}
            companyOptions={companyOptions}
            tagOptions={tagOptions}
            error={errors.company_id}
            onCompanyChange={(companyId) => update("company_id", companyId)}
            onPinnedChange={(isPinned) => update("is_pinned", isPinned)}
            onTagsChange={(tagIds) => update("tag_ids", tagIds)}
          />
        </div>
        <aside className="flex flex-col gap-6">
          <EntryPublicationPanel
            status={status}
            saving={saving}
            message={message}
            onSave={save}
          />
          <EntryLivePreview entry={entry} companyOptions={companyOptions} tagOptions={tagOptions} />
        </aside>
      </div>
    </div>
  );
}
