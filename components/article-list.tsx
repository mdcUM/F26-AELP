"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CompanyFilter } from "@/components/company-filter";
import { articleFeed, articleSettings, tagStyles } from "@/lib/mock-data";

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
];
const PAGE_SIZE = articleSettings.pageSize;

export function ArticleList() {
  const [company, setCompany] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articleFeed
      .filter((a) => company === "all" || a.company.toLowerCase() === company)
      .filter(
        (a) =>
          !q ||
          [a.title, a.company, a.topic, a.type, a.source, ...a.summary]
            .join(" ")
            .toLowerCase()
            .includes(q),
      )
      .sort((a, b) =>
        sort === "new"
          ? b.date.localeCompare(a.date)
          : a.date.localeCompare(b.date),
      );
  }, [company, query, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const slice = filtered.slice(start, start + PAGE_SIZE);
  const goTo = (n: number) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder={articleSettings.searchPlaceholder}
          className="h-11 rounded-none border-navy pl-10 text-sm dark:border-white/30"
        />
      </div>

      {/* chips + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CompanyFilter
          total={articleFeed.length}
          value={company}
          onValueChange={(v) => {
            setCompany(v);
            setPage(1);
          }}
        />
        <Select
          value={sort}
          onValueChange={(v) => {
            setSort(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-[170px] rounded-none text-xs dark:border-white/20">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="new">Sort: Newest first</SelectItem>
            <SelectItem value="old">Sort: Oldest first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-xs text-muted-foreground">
        {filtered.length
          ? `Showing ${start + 1}–${start + slice.length} of ${filtered.length} articles`
          : "Showing 0 articles"}
      </p>

      {/* list */}
      <ol className="border-t border-border">
        {slice.length === 0 && (
          <li className="border-b border-border py-12 text-center text-sm text-muted-foreground">
            No articles match these filters.{" "}
            <button
              className="font-semibold text-brand underline"
              onClick={() => {
                setCompany("all");
                setQuery("");
                setPage(1);
              }}
            >
              Clear filters
            </button>
          </li>
        )}
        {slice.map((a) => {
          const [y, m, d] = a.date.split("-");
          return (
            <li
              key={a.id}
              className="grid grid-cols-[66px_minmax(0,1fr)] gap-x-5 border-b border-border py-5"
            >
              <div className="pt-0.5 text-[10px] leading-tight text-muted-foreground">
                <b className="block text-[11px] font-bold text-foreground">
                  {MONTHS[+m - 1]} {+d}
                </b>
                {y}
              </div>

              <div>
                <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  <span className="bg-navy px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white dark:bg-white/15">
                    {a.company}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-medium ${tagStyles[a.topic]}`}
                  >
                    <i className="size-1 rounded-full" />
                    {a.topic}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    {a.type}
                  </span>
                </div>

                <h2 className="mb-2 text-xl font-extrabold leading-tight">
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {a.title}
                  </a>
                </h2>
                <p className="max-w-[560px] text-xs leading-relaxed text-muted-foreground">
                  {a.summary.join(" ")}
                </p>
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-block text-[9px] font-bold uppercase tracking-wider text-brand hover:underline"
                >
                  Reported by {a.source} ↗
                </a>
              </div>
            </li>
          );
        })}
      </ol>

      {/* pagination */}
      {filtered.length > PAGE_SIZE && (
        <nav
          className="flex items-center justify-between"
          aria-label="Pagination"
        >
          <span className="text-xs text-muted-foreground">
            Page {current} of {pages}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-none text-xs"
              disabled={current <= 1}
              onClick={() => goTo(current - 1)}
            >
              ← Back
            </Button>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <Button
                key={n}
                size="sm"
                variant={n === current ? "default" : "outline"}
                className="h-8 min-w-8 rounded-none text-xs"
                aria-current={n === current ? "page" : undefined}
                onClick={() => goTo(n)}
              >
                {n}
              </Button>
            ))}
            <Button
              size="sm"
              variant="outline"
              className="h-8 rounded-none text-xs"
              disabled={current >= pages}
              onClick={() => goTo(current + 1)}
            >
              Next →
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}
