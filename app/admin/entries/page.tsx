import { redirect } from "next/navigation";
import { Suspense } from "react";
import { deleteEntries } from "@/app/admin/entries/actions";
import { EntriesHeader } from "@/components/admin/entries/entries-header";
import { EntriesFilters } from "@/components/admin/entries/entries-filters";
import { entriesHref } from "@/components/admin/entries/entries-href";
import { EntriesTable } from "@/components/admin/entries/entries-table";
import { EntriesPagination } from "@/components/admin/entries/entries-pagination";
import { SelectableTable } from "@/components/admin/selection";
import { getAccess } from "@/lib/admin/access";
import {
  ENTRIES_PAGE_SIZE,
  listCompanyOptions,
  listEntries,
  listTags,
  parseSorts,
} from "@/lib/entries/queries";

type SearchParams = {
  q?: string;
  status?: string;
  company?: string;
  tag?: string;
  page?: string;
  sort?: string;
};
type Props = { searchParams: Promise<SearchParams> };

export default function EntriesPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<EntriesSkeleton />}>
      <EntriesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function EntriesContent({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const sorts = parseSorts(params.sort);

  const [{ rows, total, allIds }, companies, tags, access] = await Promise.all([
    listEntries({ ...params, page, sorts }),
    listCompanyOptions(),
    listTags(),
    getAccess(),
  ]);

  if (rows.length === 0 && total > 0) redirect(entriesHref(params, { page: undefined }));

  const filtered = Boolean(params.q || params.status || params.company || params.tag);

  return (
    <div className="flex flex-col gap-6">
      <EntriesHeader total={total} />
      <EntriesFilters companies={companies} tags={tags} />
      <div className="overflow-hidden border bg-card">
        <SelectableTable
          pageIds={rows.map((row) => row.id)}
          allIds={allIds}
          one="entry"
          many="entries"
          onDelete={deleteEntries}
        >
          <EntriesTable
            entries={rows}
            filtered={filtered}
            sorts={sorts}
            params={params}
            canDelete={!!access?.can("entries.edit")}
          />
        </SelectableTable>
      </div>
      <EntriesPagination page={page} pageSize={ENTRIES_PAGE_SIZE} total={total} params={params} />
    </div>
  );
}

function EntriesSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <EntriesHeader />
      <div className="border bg-card p-6 text-sm text-muted-foreground">
        Loading entries...
      </div>
    </div>
  );
}
