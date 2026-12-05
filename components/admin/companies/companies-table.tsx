import Link from "next/link";
import { Pencil } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { DeleteCompanyButton } from "@/components/admin/companies/delete-company-button";
import { companiesHref, type CompaniesParams } from "@/components/admin/companies/companies-href";
import {
  formatCompanySorts,
  PROFILE_FIELD_LABELS,
  type CompanyListRow,
  type ProfileField,
  type CompanySort,
  type CompanySortColumn,
  type SortDir,
} from "@/lib/companies/queries";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

type Props = {
  companies: CompanyListRow[];
  filtered: boolean;
  sorts: CompanySort[];
  params: CompaniesParams;
};

export function CompaniesTable({ companies, filtered, sorts, params }: Props) {
  if (companies.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="font-medium">{filtered ? "No companies match these filters" : "No companies yet"}</p>
        <p className="text-sm text-muted-foreground">
          {filtered ? (
            <>
              Try different filters, or{" "}
              <Link href="/admin/companies" className="underline underline-offset-4">
                clear them
              </Link>
              .
            </>
          ) : (
            <>
              <Link href="/admin/companies/new" className="underline underline-offset-4">
                Add the first company
              </Link>{" "}
              to get started.
            </>
          )}
        </p>
      </div>
    );
  }

  const header = { sorts, params };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
          <tr>
            <SortHeader {...header} column="name" label="Name" />
            <th className="px-4 py-3 font-medium">Summary</th>
            <th className="px-4 py-3 font-medium">Articles</th>
            <th className="px-4 py-3 font-medium">Profile</th>
            <SortHeader {...header} column="added" label="Added" />
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {companies.map((c) => (
            <tr key={c.id} className="border-b transition-colors last:border-0 hover:bg-muted/30">
              <td className="px-4 py-4">
                <Link href={`/admin/companies/${c.id}`} className="font-medium hover:underline">
                  {c.name}
                </Link>
              </td>
              <td className="max-w-md px-4 py-4">
                {c.summary ? (
                  <span className="line-clamp-2 text-muted-foreground">{c.summary}</span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </td>
              <td className="px-4 py-4 tabular-nums">{c.articleCount}</td>
              <td className="px-4 py-4">
                <ProfileStatus missing={c.missing} />
              </td>
              <td className="px-4 py-4 whitespace-nowrap">{formatDate(c.createdAt)}</td>
              <td className="px-4 py-4">
                <div className="flex items-center justify-end gap-1">
                  <Link
                    href={`/admin/companies/${c.id}`}
                    aria-label={`Edit ${c.name}`}
                    title="Edit"
                    className={buttonVariants({ variant: "ghost", size: "icon" })}
                  >
                    <Pencil />
                  </Link>
                  <DeleteCompanyButton id={c.id} name={c.name} />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ProfileStatus({ missing }: { missing: ProfileField[] }) {
  const complete = missing.length === 0;
  return (
    <span
      title={complete ? undefined : `Missing: ${missing.map((f) => PROFILE_FIELD_LABELS[f]).join(", ")}`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        complete
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-amber-200 bg-amber-50 text-amber-700"
      }`}
    >
      <span className={`size-1.5 rounded-full ${complete ? "bg-emerald-500" : "bg-amber-500"}`} />
      {complete ? "Complete" : `Incomplete (${missing.length})`}
    </span>
  );
}

function nextSorts(sorts: CompanySort[], column: CompanySortColumn, explicit: boolean) {
  const defaultDir: SortDir = column === "added" ? "desc" : "asc";
  const current = sorts.find((s) => s.column === column);

  if (!current) {
    return explicit ? [...sorts, { column, dir: defaultDir }] : [{ column, dir: defaultDir }];
  }
  if (current.dir === defaultDir) {
    return sorts.map((s) =>
      s.column === column ? { column, dir: defaultDir === "asc" ? "desc" : "asc" } : s,
    ) as CompanySort[];
  }
  return sorts.filter((s) => s.column !== column);
}

function SortHeader({
  column,
  label,
  sorts,
  params,
}: {
  column: CompanySortColumn;
  label: string;
  sorts: CompanySort[];
  params: CompaniesParams;
}) {
  const active = sorts.find((s) => s.column === column);
  const next = nextSorts(sorts, column, Boolean(params.sort));

  return (
    <th
      className="px-4 py-3 font-medium"
      aria-sort={active ? (active.dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <Link
        href={companiesHref(params, {
          sort: next.length > 0 ? formatCompanySorts(next) : undefined,
          page: undefined,
        })}
        scroll={false}
        className={`inline-flex items-center gap-1 hover:text-foreground ${active ? "text-foreground" : ""}`}
      >
        {label}
        <SortIcon dir={active?.dir} />
      </Link>
    </th>
  );
}

function SortIcon({ dir }: { dir?: SortDir }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <g className={dir === "asc" ? "text-foreground" : "opacity-30"}>
        <path d="m3 8 4-4 4 4" />
        <path d="M7 4v16" />
      </g>
      <g className={dir === "desc" ? "text-foreground" : "opacity-30"}>
        <path d="m21 16-4 4-4-4" />
        <path d="M17 20V4" />
      </g>
    </svg>
  );
}
