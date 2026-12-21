import Link from "next/link";
import { X } from "lucide-react";
import { ReviewActionsBar } from "@/components/admin/review/review-actions-bar";
import { ReviewNotes } from "@/components/admin/review/review-notes";
import { readCategoryAnswers } from "@/lib/submission-options";
import { getAccess } from "@/lib/admin/access";
import { reviewHref, statusLabel, type ReviewTab } from "@/lib/review/statuses";
import { createClient } from "@/lib/supabase/server";

const labelClass =
  "mb-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground";

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="min-w-0">
      <dt className={labelClass}>{label}</dt>
      <dd className="text-sm [overflow-wrap:anywhere]">{value || "—"}</dd>
    </div>
  );
}

export async function ReviewDetails({
  id,
  tab,
  page,
}: {
  id: number;
  tab: ReviewTab;
  page: number;
}) {
  const supabase = await createClient();
  const [{ data: s, error }, access] = await Promise.all([
    supabase.from("submissions").select("*").eq("id", id).maybeSingle(),
    getAccess(),
  ]);

  const close = (
    <Link
      href={reviewHref({ tab, page })}
      scroll={false}
      aria-label="Close report"
      className="-mr-2 p-1 opacity-80 hover:opacity-100"
    >
      <X className="size-5" />
    </Link>
  );

  if (error || !s) {
    return (
      <div className="flex items-start justify-between gap-4 border bg-card p-6 text-sm">
        <p>{error ? `Couldn't load this report: ${error.message}` : "This report was deleted."}</p>
        {close}
      </div>
    );
  }

  const submitted = new Date(s.created_at).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/New_York",
  });
  const categoryAnswers = readCategoryAnswers(s.category_answers);
  const canManage = !!access?.can("review.manage");

  return (
    <article className="border bg-card">
      <div className="bg-[#B92E36] px-6 py-4 text-white">
        <div className="flex items-start gap-3">
          <h2 className="min-w-0 flex-1 text-xl font-medium [overflow-wrap:anywhere]">
            {s.title?.trim() || "(no company)"}
          </h2>
          <span className="mt-1 bg-[#141A2E] px-2 py-0.5 text-[11px] font-medium tracking-wider uppercase">
            {statusLabel(s.status)}
          </span>
          {close}
        </div>
        <p className="mt-1 text-xs text-white/80">Submitted {submitted}</p>
      </div>

      <ReviewActionsBar
        key={id}
        id={id}
        status={s.status}
        tab={tab}
        page={page}
        canManage={canManage}
        canCreateEntry={!!access?.can("entries.create")}
      />

      <div className="flex flex-col gap-6 p-6">
        <div>
          <h3 className={labelClass}>What they reported</h3>
          <p className="border bg-muted/40 p-4 whitespace-pre-line [overflow-wrap:anywhere]">
            {s.content?.trim() || "No description"}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 xl:grid-cols-4">
          <Detail label="Industry" value={s.industry} />
          <Detail label="State" value={s.state} />
          <Detail label="Timeframe" value={s.timeframe} />
          <Detail label="Reporter role" value={s.reporter_role} />
        </dl>

        {categoryAnswers.length > 0 && (
          <section>
            <h3 className={labelClass}>Additional form answers</h3>
            <dl className="grid grid-cols-2 gap-6 border p-4">
              {categoryAnswers.map(({ id, label, value }) => (
                <Detail key={id} label={label} value={value} />
              ))}
            </dl>
          </section>
        )}

        <dl className="grid grid-cols-2 gap-6 border-l-[3px] border-[#B92E36] bg-muted/40 px-4 py-3">
          <Detail label="OK to follow up" value={s.follow_up_ok ? "Yes" : "No"} />
          <Detail label="Contact" value={s.submitter_info || "Not provided"} />
        </dl>

        {canManage ? (
          <ReviewNotes key={id} id={id} initialNotes={s.notes ?? ""} />
        ) : (
          s.notes && (
            <dl>
              <Detail label="Internal notes" value={s.notes} />
            </dl>
          )
        )}
      </div>
    </article>
  );
}
