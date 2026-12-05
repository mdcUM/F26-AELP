import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { companiesHref, type CompaniesParams } from "@/components/admin/companies/companies-href";

type Props = {
  page: number;
  pageSize: number;
  total: number;
  params: CompaniesParams;
};

export function CompaniesPagination({ page, pageSize, total, params }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const href = (p: number) => companiesHref(params, { page: p > 1 ? String(p) : undefined });

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 text-sm">
      <p className="text-muted-foreground">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <PageLink href={page > 1 ? href(page - 1) : null}>
          <ChevronLeft />
          Previous
        </PageLink>
        <PageLink href={page < totalPages ? href(page + 1) : null}>
          Next
          <ChevronRight />
        </PageLink>
      </div>
    </nav>
  );
}

function PageLink({ href, children }: { href: string | null; children: React.ReactNode }) {
  const className = buttonVariants({ variant: "outline" });
  if (!href) {
    return (
      <span className={`${className} pointer-events-none opacity-50`} aria-disabled>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
