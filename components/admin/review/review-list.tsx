import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 10;
const eyebrow = "text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground";

export async function ReviewList({
  status,
  selectedId,
  page = 1,
}: {
  status: string;
  selectedId?: string;
  page: number;
}) {
  if (page < 1) redirect(`/admin/review?status=${status}`);

  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;

  let query = supabase.from("submissions").select("*", { count: "exact" });
  if (status !== "all") query = query.eq("status", status);

  const { data: submissions, error, count } = await query
    .order("created_at", { ascending: false })
    .range(from, from + PAGE_SIZE - 1);

  if (error?.code === "PGRST103") redirect(`/admin/review?status=${status}`);
  if (error) {
    return (
      <div className="border border-l-[3px] border-l-[#B92E36] bg-card p-6 text-sm">
        Couldn&apos;t load submissions: {error.message}
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="border bg-card px-6 py-10 text-center">
        <p className={eyebrow}>{status === "new" ? "All caught up" : "Nothing here yet"}</p>
      </div>
    );
  }

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);
  const pageHref = (p: number) => `/admin/review?status=${status}&page=${p}`;

  return (
    <div className="flex flex-col gap-4">
      <ul className="border bg-card">
        {submissions.map((s) => {
          const selected = String(s.id) === selectedId;
          return (
            <li key={s.id} className="border-b last:border-b-0">
              <Link
                href={`/admin/review?status=${status}&page=${page}&id=${s.id}`}
                scroll={false}
                aria-current={selected ? "true" : undefined}
                className={`block border-l-[3px] px-4 py-3 transition-colors ${
                  selected
                    ? "border-[#B92E36] bg-muted"
                    : "border-transparent hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`flex-1 ${eyebrow}`}>
                    {new Date(s.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      timeZone: "America/New_York",
                    })}
                  </span>
                  {status === "all" && <StatusTag status={s.status} />}
                </div>
                <p className="mt-1 text-sm font-medium">{s.title}</p>
                <p className="mt-0.5 truncate text-xs text-muted-foreground">{s.content}</p>
              </Link>
            </li>
          );
        })}
      </ul>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-between gap-4 text-sm">
          <p className="text-muted-foreground">
            Page {page} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <PageLink href={page > 1 ? pageHref(page - 1) : null} label="Previous page">
              <ChevronLeft className="size-4" />
            </PageLink>
            <PageLink href={page < totalPages ? pageHref(page + 1) : null} label="Next page">
              <ChevronRight className="size-4" />
            </PageLink>
          </div>
        </nav>
      )}
    </div>
  );
}

export function StatusTag({ status }: { status: string }) {
  return (
    <span
      className={`px-1.5 py-px text-[10px] font-medium uppercase tracking-wider ${
        status === "new" ? "bg-[#B92E36] text-white" : "bg-muted text-muted-foreground"
      }`}
    >
      {status}
    </span>
  );
}

function PageLink({
  href,
  label,
  children,
}: {
  href: string | null;
  label: string;
  children: React.ReactNode;
}) {
  const className = "inline-flex size-9 items-center justify-center border bg-card";
  if (!href) {
    return (
      <span className={`${className} cursor-not-allowed opacity-50`} aria-disabled aria-label={label}>
        {children}
      </span>
    );
  }
  return (
    <Link href={href} scroll={false} aria-label={label} className={`${className} hover:bg-muted`}>
      {children}
    </Link>
  );
}
