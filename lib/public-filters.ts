import type { FilterOption } from "@/components/filter-select";

const RECENT = [
  { value: "30d", label: "Past 30 days", months: 0, days: 30 },
  { value: "6m", label: "Past 6 months", months: 6, days: 0 },
  { value: "12m", label: "Past 12 months", months: 12, days: 0 },
];

/** Recent ranges, then each year that has something in it. */
export function dateOptions(dates: (string | null | undefined)[]): FilterOption[] {
  const years = countOptions(dates.map((date) => date?.slice(0, 4))).sort((a, b) =>
    b.value.localeCompare(a.value),
  );
  if (years.length === 0) return [];
  return [...RECENT.map(({ value, label }) => ({ value, label })), ...years];
}

/** Dates and the range edges are compared as YYYY-MM-DD, which sorts in date order. */
export function dateMatcher(value: string): (date: string | null | undefined) => boolean {
  const range = RECENT.find((r) => r.value === value);
  if (!range) return (date) => Boolean(date?.startsWith(value));

  const day = (d: Date) =>
    [d.getFullYear(), d.getMonth() + 1, d.getDate()]
      .map((n) => String(n).padStart(2, "0"))
      .join("-");
  const now = new Date();
  const to = day(now);
  const from = day(
    new Date(now.getFullYear(), now.getMonth() - range.months, now.getDate() - range.days),
  );
  return (date) => Boolean(date) && date!.slice(0, 10) >= from && date!.slice(0, 10) <= to;
}

/** One option per distinct value, A to Z, with how often each appears. */
export function countOptions(values: (string | null | undefined)[]): FilterOption[] {
  const counts = new Map<string, number>();
  for (const value of values) {
    if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([value, count]) => ({ value, label: value, count }));
}

/** "www.reuters.com/..." becomes "reuters.com"; null when the link isn't a real URL. */
export function sourceOf(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}
