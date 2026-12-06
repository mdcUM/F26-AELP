import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function ReviewList({ status, selectedId, page = 1}: { status: string ; selectedId?: string; page: number}) {
  const supabase = await createClient();
  const PAGE_SIZE = 15;
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  if (page < 1) {
    redirect(`/admin/review?status=${status}`);
  }

  let query = supabase
  .from("submissions")
  .select("*", { count: "exact" });

  if (status !== "all") {
    query = query.eq("status", status);
  }
  const { data: submissions, error, count } = await query
  .order("created_at", { ascending: false })
  .range(from, to);

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  if (error && error.code === "PGRST103") {
    redirect(`/admin/review?status=${status}`);
  }

  if (error) return <p>Error: {error.message}</p>;
  if (submissions.length === 0) return (
    <div className="border px-6 py-3 text-left">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        {status === "new" ? "All caught up" : "Nothing here yet"}
      </p>
    </div>
  );

  return (
    <div>
    <ul className="border">
      {submissions.map((s) => {
        const selected = String(s.id) === selectedId;
        return (
          <li key={s.id} className="border-b last:border-b-0">
            <Link
              href={`/admin/review?status=${status}&page=${page}&id=${s.id}`}
              scroll={false}
              className={`block border-l-[3px] p-3 ${selected ? "border-[#c41f2c] bg-muted" : "border-transparent"}`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="flex-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground"
                >
                  {new Date(s.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "America/New_York",
                  })}
                </span>
                <span className="rounded-[1px] bg-[#141A2E] px-1.5 text-[10px] font-medium uppercase tracking-wider text-white">
                  {s.status}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium">{s.title}</p>
              <p
                className="mt-0.5 truncate text-xs text-muted-foreground"
              >
                {s.content}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
    {totalPages > 1 && (
      <div className="flex items-center justify-between border-t p-3 text-sm">
        {page > 1 ? (
          <Link href={`/admin/review?status=${status}&page=${page - 1}`} scroll={false}>
            ← Previous
          </Link>
        ) : <span />}
        <span className="text-muted-foreground">Page {page} of {totalPages}</span>
        {page < totalPages ? (
          <Link href={`/admin/review?status=${status}&page=${page + 1}`} scroll={false}>
            Next →
          </Link>
        ) : <span />}
      </div>
    )}
    </div>
  );
}