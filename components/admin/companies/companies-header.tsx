import Link from "next/link";
import { Plus } from "lucide-react";

export function CompaniesHeader({ total }: { total?: number }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Companies
          {total !== undefined && (
            <span className="ml-3 font-normal text-muted-foreground">{total}</span>
          )}
        </h1>
        <p className="text-sm text-muted-foreground">
          Every company profile on the public site. Search to find one, then open it to edit its
          intro, publications, issue notes, and pinned entries.
        </p>
      </div>
      <Link
        href="/admin/companies/new"
        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-[#c41f2c] px-4 text-sm font-medium text-white transition-colors hover:bg-[#a51a25]"
      >
        <Plus className="size-4" />
        New company
      </Link>
    </div>
  );
}
