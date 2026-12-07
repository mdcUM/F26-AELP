import { Suspense } from "react";
import { ReviewTabs, REVIEW_TABS } from "@/components/admin/review/review-tabs";
import { ReviewList } from "@/components/admin/review/review-list";
import { ReviewDetails } from "@/components/admin/review/review-details";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ status?: string; id?: string; page?: string }> };

export default function ReviewPage({ searchParams }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<ReviewHeader />}>
        <HeaderWithCounts searchParams={searchParams} />
      </Suspense>

      <div className="grid grid-cols-[380px_1fr] items-start gap-6">
        <Suspense fallback={<LoadingBox label="Loading submissions..." />}>
          <ListWithStatus searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<LoadingBox label="Loading..." />}>
          <DetailWithId searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

function ReviewHeader({
  current = "",
  counts,
}: {
  current?: string;
  counts?: Record<string, number>;
}) {
  const total = counts?.[current];
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">
          Review queue
          {total !== undefined && (
            <span className="ml-3 font-normal text-muted-foreground">{total}</span>
          )}
        </h1>
        <p className="text-sm text-muted-foreground">
          Tips and reports submitted through the site. Open one to read it, leave internal notes,
          and move it to the right pile.
        </p>
      </div>
      <ReviewTabs current={current} counts={counts} />
    </div>
  );
}

async function HeaderWithCounts({ searchParams }: Props) {
  const { status = "new" } = await searchParams;
  const supabase = await createClient();

  // Counts rows per tab without downloading them.
  const countFor = async (s: string) => {
    let query = supabase.from("submissions").select("*", { count: "exact", head: true });
    if (s !== "all") query = query.eq("status", s);
    const { count } = await query;
    return count ?? 0;
  };

  const counts = Object.fromEntries(
    await Promise.all(REVIEW_TABS.map(async (t) => [t.status, await countFor(t.status)] as const)),
  );

  return <ReviewHeader current={status} counts={counts} />;
}

async function ListWithStatus({ searchParams }: Props) {
  const { status = "new", id, page = "1" } = await searchParams;
  return <ReviewList status={status} selectedId={id} page={Number(page) || 1} />;
}

async function DetailWithId({ searchParams }: Props) {
  const { status = "new", id } = await searchParams;
  return <ReviewDetails id={id} tab={status} />;
}

function LoadingBox({ label }: { label: string }) {
  return <div className="border bg-card p-6 text-sm text-muted-foreground">{label}</div>;
}
