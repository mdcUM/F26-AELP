import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export async function ReviewList({ status, selectedId }: { status: string ; selectedId?: string}) {
  const supabase = await createClient();

  let query = supabase
  .from("submissions")
  .select("*");

  if (status !== "all") {
    query = query.eq("status", status);
  }

  const { data: submissions, error } = await query.order("created_at", { ascending: false });

  if (error) return <p>Error: {error.message}</p>;
  if (submissions.length === 0) return (
    <div className="border px-6 py-3 text-left">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
        {status === "new" ? "All caught up" : "Nothing here yet"}
      </p>
    </div>
  );

  return (
    <ul className="border">
      {submissions.map((s) => {
        const selected = String(s.id) === selectedId;
        return (
          <li key={s.id} className="border-b last:border-b-0">
            <Link
              href={`/admin/review?status=${status}&id=${s.id}`}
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
  );
}