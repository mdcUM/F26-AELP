import Link from "next/link";
import { Pencil } from "lucide-react";
import { ClickableRow } from "@/components/admin/clickable-row";
import { buttonVariants } from "@/components/ui/button";
import { ProfileStatus } from "@/components/admin/companies/profile-status";
import { DeleteCompanyButton } from "@/components/admin/companies/delete-company-button";
import { SelectPageCheckbox, SelectRowCheckbox } from "@/components/admin/selection";
import { companiesHref, type CompaniesParams } from "@/components/admin/companies/companies-href";
import {
  formatCompanySorts,
  type CompanyListRow,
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
  canDelete: boolean;
};

export function CompaniesTable({ companies, filtered, sorts, params, canDelete }: Props) {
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
        <thead className="border-b bg-muted/40 text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          <tr>
            {canDelete && (
              <th className="w-px py-3 pl-4">
                <SelectPageCheckbox />
              </th>
            )}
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
            <ClickableRow key={c.id} href={`/admin/companies/${c.id}`}>
              {canDelete && (
                <td data-row-control className="w-px cursor-default py-4 pl-4">
                  <SelectRowCheckbox id={c.id} label={c.name} />
                </td>
              )}
              <td className="min-w-40 px-4 py-4">
                <Link
                  href={`/admin/companies/${c.id}`}
                  className="font-medium hover:underline"
                >
                  {c.name}
                </Link>
              </td>
              {/* Takes the space that's left, so a long summary can't push the buttons off screen. */}
              <td className="w-full max-w-0 min-w-32 px-4 py-4">
                {c.summary ? (
                  <span className="block truncate text-muted-foreground">
                    {c.summary}
                  </span>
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
                <div data-row-control className="flex cursor-default items-center justify-end gap-2">
                  <Link
                    href={`/admin/companies/${c.id}`}
                    aria-label={`Edit ${c.name}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Pencil />
                    Edit
                  </Link>
                  {canDelete && <DeleteCompanyButton id={c.id} name={c.name} />}
                </div>
              </td>
            </ClickableRow>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Single-column sort: clicking a new column replaces the current sort; clicking the
// active column flips its direction, then clears it (falling back to the default).
function nextSorts(sorts: CompanySort[], column: CompanySortColumn): CompanySort[] {
  const defaultDir: SortDir = column === "added" ? "desc" : "asc";
  const current = sorts.find((s) => s.column === column);

  if (!current) return [{ column, dir: defaultDir }];
  if (current.dir === defaultDir) return [{ column, dir: defaultDir === "asc" ? "desc" : "asc" }];
  return [];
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
  const next = nextSorts(sorts, column);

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
