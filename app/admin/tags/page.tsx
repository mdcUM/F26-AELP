import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TagsFilters } from "@/components/admin/tags/tags-filters";
import { TagsHeader } from "@/components/admin/tags/tags-header";
import { tagsHref } from "@/components/admin/tags/tags-href";
import { TagsPagination } from "@/components/admin/tags/tags-pagination";
import { TagsTable } from "@/components/admin/tags/tags-table";
import { listTagRows, parseTagSorts, TAGS_PAGE_SIZE, type TagFilters } from "@/lib/tags/queries";

type SearchParams = {
  q?: string;
  page?: string;
  sort?: string;
  usage?: string;
  entriesMin?: string;
  entriesMax?: string;
  after?: string;
  before?: string;
};
type Props = { searchParams: Promise<SearchParams> };

function isoDate(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

function count(value?: string) {
  const n = Number(value);
  return value && Number.isInteger(n) && n >= 0 ? n : undefined;
}

export default function AdminTagsPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<TagsSkeleton />}>
      <TagsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function TagsContent({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const sorts = parseTagSorts(params.sort);
  const filters: TagFilters = {
    q: params.q,
    usage: params.usage === "used" || params.usage === "unused" ? params.usage : undefined,
    entriesMin: count(params.entriesMin),
    entriesMax: count(params.entriesMax),
    after: isoDate(params.after),
    before: isoDate(params.before),
  };

  const { rows, total, maxEntries, colors } = await listTagRows({ filters, page, sorts });
  if (rows.length === 0 && total > 0) redirect(tagsHref(params, { page: undefined }));

  const filtered = Object.values(filters).some((value) => value !== undefined && value !== "");

  return (
    <div className="flex flex-col gap-6">
      <TagsHeader total={total} usedColors={colors} />
      <TagsFilters maxEntries={maxEntries} />
      <div className="overflow-hidden border bg-card">
        <TagsTable usedColors={colors} tags={rows} filtered={filtered} sorts={sorts} params={params} />
      </div>
      <TagsPagination page={page} pageSize={TAGS_PAGE_SIZE} total={total} params={params} />
    </div>
  );
}

function TagsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <TagsHeader />
      <div className="border bg-card p-6 text-sm text-muted-foreground">
        Loading tags...
      </div>
    </div>
  );
}
