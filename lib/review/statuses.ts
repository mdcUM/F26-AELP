export const REVIEW_STATUSES = [
  { value: "new", label: "New" },
  { value: "to-do", label: "To Do" },
  { value: "follow-up", label: "Follow Up" },
  { value: "reviewed", label: "Reviewed" },
  { value: "spam", label: "Spam" },
] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number]["value"];
export type ReviewTab = ReviewStatus | "all";

export function isReviewStatus(value: unknown): value is ReviewStatus {
  return REVIEW_STATUSES.some((s) => s.value === value);
}

/** Anything unexpected in the URL falls back to the New tab. */
export function parseReviewTab(value: string | undefined): ReviewTab {
  return value === "all" || isReviewStatus(value) ? value : "new";
}

export function parsePage(value: string | undefined) {
  const page = Number(value ?? 1);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function statusLabel(status: string) {
  return REVIEW_STATUSES.find((s) => s.value === status)?.label ?? status;
}

export function reviewHref({ tab, page = 1, id }: { tab: ReviewTab; page?: number; id?: number }) {
  const params = new URLSearchParams({ status: tab });
  if (page > 1) params.set("page", String(page));
  if (id !== undefined) params.set("id", String(id));
  return `/admin/review?${params}`;
}

/** Postgres rejects a status that isn't in the enum yet: the To Do migration hasn't been run. */
export function isMissingStatus(error: { code?: string } | null) {
  return error?.code === "22P02";
}

export const TODO_SETUP_MESSAGE =
  "The To Do tab needs a database update first. Run supabase/migrations/20261210_submission_todo_status.sql in Supabase.";
