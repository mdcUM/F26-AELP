import Link from "next/link";

export const REVIEW_TABS = [
  { label: "New", status: "new" },
  { label: "Follow up", status: "follow-up" },
  { label: "Reviewed", status: "reviewed" },
  { label: "Spam", status: "spam" },
  { label: "All", status: "all" },
];

export function ReviewTabs({
  current,
  counts,
}: {
  current: string;
  counts?: Record<string, number>;
}) {
  return (
    <nav aria-label="Submission status" className="flex border-b">
      {REVIEW_TABS.map((tab) => {
        const count = counts?.[tab.status];
        const active = tab.status === current;
        return (
          <Link
            key={tab.status}
            href={`/admin/review?status=${tab.status}`}
            aria-current={active ? "page" : undefined}
            className={`-mb-px flex items-center gap-2 border-b-[3px] px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
              active
                ? "border-[#B92E36] text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
            {count !== undefined && (
              <span
                className={`min-w-5 px-1.5 py-px text-center text-[10px] tabular-nums ${
                  tab.status === "new" && count > 0
                    ? "bg-[#B92E36] text-white"
                    : "bg-muted text-muted-foreground"
                }`}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
