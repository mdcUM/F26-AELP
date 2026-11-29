import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EntryEditor } from "@/components/admin/entries/entry-editor";
import { getEntry, listCompanyOptions, listTags } from "@/lib/entries/queries";

async function ExistingEntryEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [entry, companyOptions, tagOptions] = await Promise.all([
    getEntry(Number(id)),
    listCompanyOptions(),
    listTags(),
  ]);
  if (!entry) notFound();

  return (
    <EntryEditor
      entryId={entry.id}
      initialEntry={entry}
      initialStatus={entry.status}
      companyOptions={companyOptions}
      tagOptions={tagOptions}
    />
  );
}

export default function EntryPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <ExistingEntryEditor params={params} />
    </Suspense>
  );
}
