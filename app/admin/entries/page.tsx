import { Suspense } from "react";
import { EntriesHeader } from "@/components/admin/entries/entries-header";
import { EntriesFilters } from "@/components/admin/entries/entries-filters";
import { EntriesTable } from "@/components/admin/entries/entries-table";
import { EntriesPagination } from "@/components/admin/entries/entries-pagination";
import {
  ENTRIES_PAGE_SIZE,
  listCompanyOptions,
  listEntries,
  listTags,
} from "@/lib/entries/queries";

type SearchParams = { q?: string; status?: string; company?: string; tag?: string; page?: string };
type Props = { searchParams: Promise<SearchParams> };

// Entries overview: header, search/filters, table, pagination.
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

  const [{ rows, total }, companies, tags] = await Promise.all([
    listEntries({ ...params, page }),
    listCompanyOptions(),
    listTags(),
  ]);
  const filtered = Boolean(params.q || params.status || params.company || params.tag);

  return (
    <div className="flex flex-col gap-6">
      <EntriesHeader total={total} />
      <div className="rounded-lg border bg-card">
        <EntriesFilters companies={companies} tags={tags} />
        <EntriesTable entries={rows} filtered={filtered} />
        <EntriesPagination
          page={page}
          pageSize={ENTRIES_PAGE_SIZE}
          total={total}
          params={params}
        />
      </div>
    </div>
  );
}

function EntriesSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <EntriesHeader />
      <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        Loading entries...
      </div>
    </div>
  );
}
