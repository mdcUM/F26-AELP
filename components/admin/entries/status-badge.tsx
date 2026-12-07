import type { EntryStatus } from "@/lib/types";

const STYLES: Record<EntryStatus, { label: string; dot: string }> = {
  draft: { label: "Draft", dot: "bg-muted-foreground" },
  published: { label: "Published", dot: "bg-emerald-600" },
  archived: { label: "Archived", dot: "bg-amber-500" },
};

export function StatusBadge({ status }: { status: EntryStatus }) {
  const { label, dot } = STYLES[status];
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap">
      <span className={`size-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
