import { redirect } from "next/navigation";
import { Suspense } from "react";
import { deleteCompanies } from "@/app/admin/companies/actions";
import { CompaniesFilters } from "@/components/admin/companies/companies-filters";
import { CompaniesHeader } from "@/components/admin/companies/companies-header";
import { companiesHref } from "@/components/admin/companies/companies-href";
import { CompaniesPagination } from "@/components/admin/companies/companies-pagination";
import { CompaniesTable } from "@/components/admin/companies/companies-table";
import { SelectableTable } from "@/components/admin/selection";
import { getAccess } from "@/lib/admin/access";
import {
  COMPANIES_PAGE_SIZE,
  getMaxArticleCount,
  listCompanies,
  parseCompanySorts,
  type CompanyFilters,
} from "@/lib/companies/queries";

type SearchParams = {
  q?: string;
  page?: string;
  sort?: string;
  after?: string;
  before?: string;
  articlesMin?: string;
  articlesMax?: string;
  profile?: string;
};
type Props = { searchParams: Promise<SearchParams> };

function isoDate(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

function count(value?: string) {
  const n = Number(value);
  return value && Number.isInteger(n) && n >= 0 ? n : undefined;
}

export default function AdminCompaniesPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<CompaniesSkeleton />}>
      <CompaniesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function CompaniesContent({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const sorts = parseCompanySorts(params.sort);
  const filters: CompanyFilters = {
    q: params.q,
    after: isoDate(params.after),
    before: isoDate(params.before),
    articlesMin: count(params.articlesMin),
    articlesMax: count(params.articlesMax),
    profile:
      params.profile === "complete" || params.profile === "incomplete" ? params.profile : undefined,
  };

  const [{ rows, total, allIds, withArticles }, maxArticles, access] = await Promise.all([
    listCompanies({ filters, page, sorts }),
    getMaxArticleCount(),
    getAccess(),
  ]);
  if (rows.length === 0 && total > 0) redirect(companiesHref(params, { page: undefined }));

  const filtered = Object.values(filters).some((value) => value !== undefined && value !== "");

  return (
    <div className="flex flex-col gap-6">
      <CompaniesHeader total={total} />
      <CompaniesFilters maxArticles={maxArticles} />
      <div className="overflow-hidden border bg-card">
        <SelectableTable
          pageIds={rows.map((row) => row.id)}
          allIds={allIds}
          keptIds={withArticles}
          keptReason="Companies with articles can't be deleted until those articles are deleted or moved to another company."
          one="company"
          many="companies"
          onDelete={deleteCompanies}
        >
          <CompaniesTable
            companies={rows}
            filtered={filtered}
            sorts={sorts}
            params={params}
            canDelete={!!access?.can("companies.delete")}
          />
        </SelectableTable>
      </div>
      <CompaniesPagination page={page} pageSize={COMPANIES_PAGE_SIZE} total={total} params={params} />
    </div>
  );
}

function CompaniesSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <CompaniesHeader />
      <div className="border bg-card p-6 text-sm text-muted-foreground">
        Loading companies...
      </div>
    </div>
  );
}
