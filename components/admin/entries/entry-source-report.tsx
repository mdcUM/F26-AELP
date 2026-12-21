import Link from "next/link";
import { reviewHref } from "@/lib/review/statuses";
import type { SourceReport } from "@/lib/review/report";

/** Keeps the original report in view while its entry is being written. */
export function EntrySourceReport({ report }: { report: SourceReport }) {
  return (
    <section className="flex flex-col gap-3 border border-l-[3px] border-l-[#B92E36] bg-card p-5 text-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
          From the review queue
        </h2>
        <Link
          href={reviewHref({ tab: "all", id: report.id })}
          target="_blank"
          className="text-xs font-medium text-[#B92E36] hover:underline"
        >
          Open report
        </Link>
      </div>
      <p className="font-medium [overflow-wrap:anywhere]">{report.title || "(no company)"}</p>
      <p className="max-h-60 overflow-y-auto whitespace-pre-line text-muted-foreground [overflow-wrap:anywhere]">
        {report.content || "No description"}
      </p>
      {report.details && <p className="text-xs text-muted-foreground">{report.details}</p>}
      {report.categoryAnswers.length > 0 && (
        <dl className="grid gap-2 text-xs [overflow-wrap:anywhere]">
          {report.categoryAnswers.map(({ id, label, value }) => (
            <div key={id}>
              <dt className="font-medium">{label}</dt>
              <dd className="text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="border-t pt-3 text-xs text-muted-foreground">
        This is the reporter&apos;s account. Check it and rewrite the summary before publishing.
      </p>
    </section>
  );
}
