import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { reviewHref, type ReviewTab } from "@/lib/review/statuses";

export function ReviewPagination({
  tab,
  page,
  totalPages,
}: {
  tab: ReviewTab;
  page: number;
  totalPages: number;
}) {
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 text-sm">
      <p className="text-muted-foreground">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-2">
        <PageButton href={page > 1 ? reviewHref({ tab, page: page - 1 }) : null}>
          <ChevronLeft />
          Previous
        </PageButton>
        <PageButton href={page < totalPages ? reviewHref({ tab, page: page + 1 }) : null}>
          Next
          <ChevronRight />
        </PageButton>
      </div>
    </nav>
  );
}

function PageButton({ href, children }: { href: string | null; children: React.ReactNode }) {
  if (!href) {
    return (
      <Button type="button" variant="outline" disabled>
        {children}
      </Button>
    );
  }
  return (
    <Button asChild variant="outline">
      <Link href={href}>{children}</Link>
    </Button>
  );
}
