import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export function EntriesPagination({
  page = 1,
  pageSize = 20,
  total = 0,
  params = {},
}: {
  page?: number;
  pageSize?: number;
  total?: number;
  params?: Record<string, string | undefined>;
}) {
  if (total === 0) return null;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);

  // Keep the current search and filters when changing page.
  function hrefFor(p: number) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") qs.set(k, v);
    if (p > 1) qs.set("page", String(p));
    const s = qs.toString();
    return s ? `/admin/entries?${s}` : "/admin/entries";
  }

  const button = buttonVariants({ variant: "outline", size: "sm" });
  const disabled = `${button} pointer-events-none opacity-50`;

  return (
    <div className="flex items-center justify-between gap-4 border-t px-4 py-4 text-sm">
      <p className="text-muted-foreground">
        {first > total ? "No entries on this page" : `Showing ${first}–${last} of ${total} entries`}
      </p>
      <div className="flex items-center gap-3">
        {page > 1 ? (
          <Link href={hrefFor(page - 1)} className={button}>
            Previous
          </Link>
        ) : (
          <span className={disabled} aria-disabled>
            Previous
          </span>
        )}
        <span className="text-muted-foreground">
          Page {page} of {totalPages}
        </span>
        {page < totalPages ? (
          <Link href={hrefFor(page + 1)} className={button}>
            Next
          </Link>
        ) : (
          <span className={disabled} aria-disabled>
            Next
          </span>
        )}
      </div>
    </div>
  );
}
