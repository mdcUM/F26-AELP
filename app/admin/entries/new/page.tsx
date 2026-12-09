import { connection } from "next/server";
import { Suspense } from "react";
import { EntryEditor } from "@/components/admin/entries/entry-editor";
import { listCompanyOptions, listTags } from "@/lib/entries/queries";
import { EMPTY_ENTRY } from "@/lib/types";

async function NewEntryEditor() {
  await connection();
  const [companyOptions, tagOptions] = await Promise.all([listCompanyOptions(), listTags()]);

  return (
    <EntryEditor
      entryId={null}
      canEdit
      initialEntry={EMPTY_ENTRY}
      initialStatus="draft"
      companyOptions={companyOptions}
      tagOptions={tagOptions}
    />
  );
}

export default function NewEntryPage() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <NewEntryEditor />
    </Suspense>
  );
}
