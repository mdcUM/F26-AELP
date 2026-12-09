import { Suspense } from "react";
import { ReviewDetails } from "@/components/admin/review/review-details";
import { ReviewList } from "@/components/admin/review/review-list";
import { ReviewTabs } from "@/components/admin/review/review-tabs";
import { parsePage, parseReviewTab, type ReviewStatus } from "@/lib/review/statuses";
import { createClient } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ status?: string; id?: string; page?: string }> };

export default function ReviewPage({ searchParams }: Props) {
  return (
    <div className="flex flex-col gap-6 [&_*]:rounded-none">
      <div className="-mx-8 -mt-8 bg-[#141A2E] px-8 pt-5">
        <h1 className="text-2xl font-extrabold tracking-wide text-white uppercase">Review queue</h1>
        <Suspense fallback={<ReviewTabs />}>
          <TabsWithCounts searchParams={searchParams} />
        </Suspense>
      </div>

      <Suspense fallback={<p className="text-sm text-muted-foreground">Loading reports...</p>}>
        <Queue searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TabsWithCounts({ searchParams }: Props) {
  const { status } = await searchParams;
  const supabase = await createClient();

  // Counts rows with a given status, without downloading them.
  const countFor = async (value: ReviewStatus) => {
    const { count, error } = await supabase
      .from("submissions")
      .select("id", { count: "exact", head: true })
      .eq("status", value);
    return error ? undefined : (count ?? 0);
  };

  const [newCount, todoCount, followUpCount] = await Promise.all([
    countFor("new"),
    countFor("to-do"),
    countFor("follow-up"),
  ]);

  return (
    <ReviewTabs
      current={parseReviewTab(status)}
      counts={{ new: newCount, "to-do": todoCount, "follow-up": followUpCount }}
    />
  );
}

// The list fills the page until a report is opened, then the two sit side by side.
async function Queue({ searchParams }: Props) {
  const params = await searchParams;
  const tab = parseReviewTab(params.status);
  const page = parsePage(params.page);
  const id = Number(params.id);
  const openId = Number.isSafeInteger(id) && id > 0 ? id : undefined;

  return (
    <div
      className={
        openId === undefined
          ? ""
          : "grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
      }
    >
      {/* On small screens the open report takes over from the list. */}
      <div className={openId === undefined ? "" : "hidden lg:block"}>
        <ReviewList tab={tab} page={page} openId={openId} />
      </div>
      {openId !== undefined && (
        <Suspense
          key={openId}
          fallback={<p className="text-sm text-muted-foreground">Loading report...</p>}
        >
          <ReviewDetails id={openId} tab={tab} page={page} />
        </Suspense>
      )}
    </div>
  );
}
