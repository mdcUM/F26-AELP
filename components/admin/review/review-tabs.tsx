import Link from "next/link";

const tabs = [
  { label: "New", status: "new" },
  { label: "Follow Up", status: "follow-up" },
  { label: "Reviewed", status: "reviewed" },
  { label: "Spam", status: "spam" },
  { label: "All", status: "all" },
];



export function ReviewTabs({ current, counts}: { current: string ; counts?: Record<string, number>}) {
  return (
    <div className="mt-4 flex gap-0.5">
      {tabs.map((tab) => {
        const count = counts?.[tab.status];
        const active = tab.status === current;
        return (
          <Link
            key={tab.status}
            href={`/admin/review?status=${tab.status}`}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm ${
              active
                ? "bg-white font-medium text-[#141A2E]"
                : "text-white/75 hover:text-white"
            }`}
          >
            {tab.label}
            {count !== undefined && (
              <span
                className={`px-1.5 text-[10px] font-medium text-white ${
                  tab.status === "new" ? "bg-[#c41f2c]" : "bg-[#6B7080]"
                }`}
              >
                {count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}