import Link from "next/link";
import { StatusBadge } from "@/components/admin/entries/status-badge";
import type { EntryListRow } from "@/lib/entries/queries";

// Pastel pill colours; a tag always gets the same one, picked from its id.
const TAG_COLORS = [
  "bg-pink-100 text-pink-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-emerald-100 text-emerald-800",
  "bg-sky-100 text-sky-800",
  "bg-orange-100 text-orange-800",
];

function formatDate(date: string | null) {
  if (!date) return "No date";
  // Dates are stored as YYYY-MM-DD; read them as UTC so they don't shift a day.
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function EntriesTable({
  entries = [],
  filtered = false,
}: {
  entries?: EntryListRow[];
  filtered?: boolean;
}) {
  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="text-sm font-medium">
          {filtered ? "No entries match these filters." : "No entries yet."}
        </p>
        <p className="text-sm text-muted-foreground">
          {filtered ? (
            "Try a different search or clear a filter."
          ) : (
            <>
              Use{" "}
              <Link href="/admin/entries/new" className="underline">
                New entry
              </Link>{" "}
              to add the first one.
            </>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Headline</th>
            <th className="px-4 py-3 font-medium">Company</th>
            <th className="px-4 py-3 font-medium">Tags</th>
            <th className="px-4 py-3 font-medium">Date ↓</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((e) => (
            <tr key={e.id} className="border-b transition-colors last:border-0 hover:bg-muted/40">
              <td className="px-4 py-5">
                <Link href={`/admin/entries/${e.id}`} className="font-medium hover:underline">
                  {e.headline}
                </Link>
              </td>
              <td className="px-4 py-5">
                {e.company ?? <span className="text-muted-foreground">None</span>}
              </td>
              <td className="px-4 py-5">
                <div className="flex flex-wrap gap-1.5">
                  {e.tags.map((t) => (
                    <span
                      key={t.id}
                      className={`rounded px-2 py-1 text-xs font-medium whitespace-nowrap ${TAG_COLORS[t.id % TAG_COLORS.length]}`}
                    >
                      {t.name}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-4 py-5 whitespace-nowrap">{formatDate(e.date)}</td>
              <td className="px-4 py-5">
                <StatusBadge status={e.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
