import Link from "next/link";
import { REVIEW_STATUSES, reviewHref, type ReviewTab } from "@/lib/review/statuses";

const tabs: { label: string; value: ReviewTab }[] = [
  ...REVIEW_STATUSES,
  { label: "All", value: "all" },
];

export function ReviewTabs({
  current,
  counts,
}: {
  current?: ReviewTab;
  counts?: Partial<Record<ReviewTab, number>>;
}) {
  return (
    <nav aria-label="Review queue" className="mt-4 flex gap-0.5 overflow-x-auto">
      {tabs.map((tab) => {
        const count = counts?.[tab.value];
        const active = tab.value === current;
        return (
          <Link
            key={tab.value}
            href={reviewHref({ tab: tab.value })}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm whitespace-nowrap ${
              active
                ? "bg-white font-medium text-[#141A2E]"
                : "text-white/75 hover:text-white"
            }`}
          >
            {tab.label}
            {count !== undefined && (
              <span
                className={`px-1.5 text-[10px] font-medium text-white ${
                  tab.value === "new" ? "bg-[#c41f2c]" : "bg-[#6B7080]"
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
