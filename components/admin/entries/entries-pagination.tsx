import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { entriesHref, type EntriesParams } from "@/components/admin/entries/entries-href";

type Props = {
  page: number;
  pageSize: number;
  total: number;
  params: EntriesParams;
};

export function EntriesPagination({ page, pageSize, total, params }: Props) {
  const totalPages = Math.ceil(total / pageSize);
  if (totalPages <= 1) return null;
  const href = (p: number) => entriesHref(params, { page: p > 1 ? String(p) : undefined });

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
      <span className={`${className} cursor-not-allowed opacity-50`} aria-disabled>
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
