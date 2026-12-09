import { connection } from "next/server";
import { Suspense } from "react";
import { EntryEditor } from "@/components/admin/entries/entry-editor";
import { listCompanyOptions, listTags } from "@/lib/entries/queries";
import { getSourceReport } from "@/lib/review/report";
import { EMPTY_ENTRY } from "@/lib/types";

type Props = { searchParams: Promise<{ from?: string }> };

async function NewEntryEditor({ searchParams }: Props) {
  await connection();
  const { from } = await searchParams;
  const [companyOptions, tagOptions, report] = await Promise.all([
    listCompanyOptions(),
    listTags(),
    getSourceReport(from),
  ]);

  // Public reports put the company's name in the title; article tips put the headline there.
  const company = companyOptions.find(
    (c) => c.name?.trim().toLowerCase() === report?.title.toLowerCase(),
  );
  const initialEntry = report
    ? {
        ...EMPTY_ENTRY,
        headline: report.isArticle ? report.title : "",
        summary: report.content,
        company_id: company?.id ?? null,
      }
    : EMPTY_ENTRY;

  return (
    <EntryEditor
      key={report?.id ?? "blank"}
      entryId={null}
      report={report ?? undefined}
      canEdit
      initialEntry={initialEntry}
      initialStatus="draft"
      companyOptions={companyOptions}
      tagOptions={tagOptions}
    />
  );
}

export default function NewEntryPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <NewEntryEditor searchParams={searchParams} />
    </Suspense>
  );
}
