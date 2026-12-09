import { redirect } from "next/navigation";
import { ReviewInbox } from "@/components/admin/review/review-inbox";
import { getAccess } from "@/lib/admin/access";
import {
  isMissingStatus,
  reviewHref,
  TODO_SETUP_MESSAGE,
  type ReviewTab,
} from "@/lib/review/statuses";
import { createClient } from "@/lib/supabase/server";

const PAGE_SIZE = 10;

const EMPTY: Record<ReviewTab, { title: string; body: string }> = {
  new: { title: "All caught up", body: "New reports from the public form show up here." },
  "to-do": {
    title: "Nothing to do",
    body: "Move a report here when it needs an entry, then create the entry from it.",
  },
  "follow-up": {
    title: "No one to follow up with",
    body: "Move a report here when you need to contact the person who sent it.",
  },
  reviewed: { title: "Nothing reviewed yet", body: "Reports you're finished with go here." },
  spam: { title: "No spam", body: "Move junk reports here, then delete them all at once." },
  all: { title: "No reports yet", body: "Reports from the public form show up here." },
};

function Message({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-2 border bg-card px-6 py-20 text-center">
      <p className="font-medium">{title}</p>
      <p className="max-w-md text-sm text-muted-foreground">{body}</p>
    </div>
  );
}

export async function ReviewList({
  tab,
  page,
  openId,
}: {
  tab: ReviewTab;
  page: number;
  openId?: number;
}) {
  const supabase = await createClient();
  const from = (page - 1) * PAGE_SIZE;

  let pageQuery = supabase
    .from("submissions")
    .select("id, title, content, status, industry, state, created_at");
  let idsQuery = supabase.from("submissions").select("id");
  if (tab !== "all") {
    pageQuery = pageQuery.eq("status", tab);
    idsQuery = idsQuery.eq("status", tab);
  }

  const [{ data, error }, { data: ids, error: idsError }, access] = await Promise.all([
    pageQuery
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + PAGE_SIZE - 1),
    idsQuery.order("id", { ascending: false }),
    getAccess(),
  ]);

  const failed = error ?? idsError;
  if (isMissingStatus(failed)) return <Message title="Almost ready" body={TODO_SETUP_MESSAGE} />;
  if (failed || !data || !ids) {
    return <Message title="Couldn't load reports" body={failed?.message ?? "Try again."} />;
  }
  // Moving or deleting the last reports on a page leaves it empty.
  if (data.length === 0 && page > 1) redirect(reviewHref({ tab }));
  if (data.length === 0) return <Message {...EMPTY[tab]} />;

  return (
    <ReviewInbox
      // Ticked reports stay ticked from page to page, and clear when the tab changes.
      key={tab}
      tab={tab}
      page={page}
      totalPages={Math.ceil(ids.length / PAGE_SIZE)}
      allIds={ids.map((row) => row.id)}
      openId={openId}
      canManage={!!access?.can("review.manage")}
      canCreateEntry={!!access?.can("entries.create")}
      rows={data.map((row) => ({
        id: row.id,
        title: row.title?.trim() || "(no company)",
        content: row.content?.trim() || "No description",
        status: row.status,
        details: [row.industry, row.state].filter(Boolean).join(" · "),
        submitted: new Date(row.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
          timeZone: "America/New_York",
        }),
      }))}
    />
  );
}
