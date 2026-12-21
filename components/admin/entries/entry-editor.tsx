"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { saveEntry } from "@/app/admin/entries/actions";
import { validateEntry, type EntryErrors } from "@/lib/entries/validation";
import type { SourceReport } from "@/lib/review/report";
import { reviewHref } from "@/lib/review/statuses";
import type { CompanyOption, EntryInput, EntryStatus, Tag } from "@/lib/types";
import { DeleteEntryButton } from "./delete-entry-button";
import { EntryCompaniesIssues } from "./entry-companies-issues";
import { EntryDetailsForm } from "./entry-details-form";
import { EntryLivePreview } from "./entry-live-preview";
import { EntryPublicationPanel } from "./entry-publication-panel";
import { EntrySourceReport } from "./entry-source-report";
import { StatusBadge } from "./status-badge";

type Props = {
  entryId: number | null;
  canEdit: boolean;
  initialEntry: EntryInput;
  initialStatus: EntryStatus;
  companyOptions: CompanyOption[];
  tagOptions: Tag[];
  /** The review queue report this new entry is based on. */
  report?: SourceReport;
};

export function EntryEditor({
  entryId,
  canEdit,
  initialEntry,
  initialStatus,
  companyOptions,
  tagOptions,
  report,
}: Props) {
  const router = useRouter();
  const [entry, setEntry] = useState(initialEntry);
  const [status] = useState(initialStatus);
  const [errors, setErrors] = useState<EntryErrors>({});
  const [saving, setSaving] = useState(false);

  function update<K extends keyof EntryInput>(key: K, value: EntryInput[K]) {
    setEntry((prev) => ({ ...prev, [key]: value }));
  }

  async function save(newStatus: EntryStatus) {
    const clientErrors = validateEntry(entry, newStatus);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) {
      toast.error("Fix the highlighted fields.");
      return;
    }

    setSaving(true);
    const result = await saveEntry(entryId, entry, newStatus, report?.id);

    if (!result.ok) {
      setSaving(false);
      setErrors(result.errors ?? {});
      toast.error(result.message ?? "Fix the highlighted fields.");
      return;
    }

    const savedId = result.id;
    const text =
      newStatus === "published"
        ? status === "published"
          ? "Published changes"
          : "Entry published"
        : status === "published"
          ? "Entry unpublished and saved as a draft"
          : "Draft saved";
    // Go back to the To Do list, so the next report is one click away.
    router.push(report ? reviewHref({ tab: "to-do" }) : "/admin/entries");
    router.refresh();
    toast(text, {
      description: result.reportReviewed ? "The report was moved to Reviewed." : undefined,
      action: { label: "View", onClick: () => router.push(`/admin/entries/${savedId}`) },
    });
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
        <fieldset disabled={!canEdit} className="flex min-w-0 flex-col gap-6 border-0 p-0">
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
        </fieldset>
        <aside className="flex flex-col gap-6">
          {report && <EntrySourceReport report={report} />}
          {canEdit && <EntryPublicationPanel status={status} saving={saving} onSave={save} />}
          {canEdit && entryId !== null && (
            <DeleteEntryButton
              id={entryId}
              headline={initialEntry.headline}
              redirectTo="/admin/entries"
              variant="panel"
            />
          )}
          <EntryLivePreview entry={entry} companyOptions={companyOptions} tagOptions={tagOptions} />
        </aside>
      </div>
    </div>
  );
}
