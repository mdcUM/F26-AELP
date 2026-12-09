"use client";

import { useMemo, useState, useRef } from "react";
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
import { TagFilter } from "@/components/tag-filter";

import { articleSettings, tagStyles } from "@/lib/mock-data";
import type { PublicArticle } from "@/lib/articles/queries";
import Link from "next/link";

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
function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "source";
  }
}

const PAGE_SIZE = 10;

export function ArticleList({
  articles,
  companyName,
}: {
  articles: PublicArticle[];
  /** Set on a company's own page: drops the company filter and puts featured articles first. */
  companyName?: string;
}) {
  const [company, setCompany] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("new");
  const [page, setPage] = useState(1);
  const [tags, setTags] = useState<string[]>([]);

const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles
      .filter(
        (a) => company === "all" || (a.company?.name ?? "").toLowerCase() === company,
      )
      .filter((a) => tags.length === 0 || a.tags.some((t) => tags.includes(t.name)))
      .filter(
        (a) =>
          !q ||
          [a.headline, a.company?.name, a.summary, ...a.tags.map((t) => t.name)]
            .join(" ")
            .toLowerCase()
            .includes(q),
      )
      .sort(
        (a, b) =>
          (companyName && sort === "new" ? Number(b.isPinned) - Number(a.isPinned) : 0) ||
          (sort === "new"
            ? (b.date ?? "").localeCompare(a.date ?? "")
            : (a.date ?? "").localeCompare(b.date ?? "")),
      );
  }, [articles, company, companyName, query, sort, tags]);

  const companyOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      if (a.company) counts.set(a.company.name, (counts.get(a.company.name) ?? 0) + 1);
    }
    return [...counts]
      .sort((x, y) => x[0].localeCompare(y[0]))
      .map(([name, count]) => ({ value: name.toLowerCase(), label: name, count }));
  }, [articles]);

  const tagOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const a of articles) {
      for (const t of a.tags) counts.set(t.name, (counts.get(t.name) ?? 0) + 1);
    }
    return [...counts]
      .sort((x, y) => x[0].localeCompare(y[0]))
      .map(([name, count]) => ({ name, count }));
  }, [articles]);


  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const start = (current - 1) * PAGE_SIZE;
  const slice = filtered.slice(start, start + PAGE_SIZE);
  const listTop = useRef<HTMLDivElement>(null);
  const goTo = (n: number) => {
    setPage(n);
    requestAnimationFrame(() => {
      listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const pageBtn =
  "border border-navy bg-navy px-3 py-2 text-[10px] font-medium uppercase tracking-[0.14em] text-white disabled:border-border disabled:bg-transparent disabled:text-muted-foreground dark:border-white/15 dark:bg-white/15";

  return (
    <div ref={listTop} className="flex scroll-mt-6 flex-col gap-4">
      {/* search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          aria-label={companyName ? `Search ${companyName} articles` : "Search articles"}
          placeholder={
            companyName
              ? `Search ${companyName} articles by keyword or tag`
              : "Search keywords, tags, or companies"
          }
          className="h-11 rounded-none border-navy pl-10 text-sm dark:border-white/30"
        />
      </div>

      {/* chips + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {!companyName && (
            <CompanyFilter
              total={articles.length}
              options={companyOptions}
              value={company}
              onValueChange={(v) => {
                setCompany(v);
                setPage(1);
              }}
            />
          )}
          <TagFilter
            options={tagOptions}
            selected={tags}
            onChange={(v) => {
              setTags(v);
              setPage(1);
            }}
          />
        </div>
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
          <SelectContent
              position="popper"
              sideOffset={4}
              className="w-(--radix-select-trigger-width) min-w-0 rounded-none"
            >
            <SelectItem value="new">Sort: Newest first</SelectItem>
            <SelectItem value="old">Sort: Oldest first</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>
          {filtered.length
            ? `Showing ${start + 1}–${start + slice.length} of ${filtered.length} articles`
            : "Showing 0 articles"}
        </span>
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => {
              setTags(tags.filter((n) => n !== t));
              setPage(1);
            }}
            className="inline-flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 text-[9px] font-medium text-gray-800 hover:bg-gray-300 dark:bg-white/15 dark:text-white"
          >
            {t} ×
          </button>
        ))}
      </div>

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
                setTags([]);
              }}
            >
              Clear filters
            </button>
          </li>
        )}
        {slice.map((a) => {
          const [y, m, d] = (a.date ?? "").split("-");
          return (
            <li
              key={a.id}
              className="grid grid-cols-[66px_minmax(0,1fr)] gap-x-5 border-b border-border py-3.5"
            >
              <div className="pt-0.5 text-[10px] leading-tight text-muted-foreground">
                {a.date ? (
                  <>
                    <b className="block text-[11px] font-bold text-foreground">
                      {MONTHS[+m - 1]} {+d}
                    </b>
                    {y}
                  </>
                ) : (
                  "No date"
                )}
              </div>

              <div>
                <div className="mb-2.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
                  {companyName && a.isPinned && (
                    <span className="bg-brand px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                      Featured
                    </span>
                  )}
                  {!companyName && a.company && (
                    <Link
                      href={`/companies/${a.company.id}`}
                      className="bg-navy px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white hover:opacity-80 dark:bg-white/15"
                    >
                      {a.company.name}
                    </Link>
                  )}
                  {a.tags.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        if (!tags.includes(t.name)) setTags([...tags, t.name]);
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 text-[9px] font-medium text-gray-800 hover:bg-gray-300 dark:bg-white/15 dark:text-white"
                    >
                      {t.name}
                    </button>
                  ))}
                </div>

                <h2 className="mb-0.5 text-xl font-extrabold leading-tight">
                  <a
                    href={a.source_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    {a.headline}
                  </a>
                </h2>
                <p className="max-w-[870px] text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                  {a.summary}
                </p>
                  {a.source_link && (
                  <a
                    href={a.source_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-block text-[9px] font-bold uppercase tracking-wider text-brand hover:underline"
                  >
                    Reported by {domainOf(a.source_link)} ↗
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {/* pagination */}
      {pages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-3 pt-2">
          <button onClick={() => goTo(current - 1)} disabled={current <= 1} className={pageBtn}>
            ← Previous
          </button>

          <div className="flex flex-1 items-center justify-center gap-3">
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => goTo(n)}
                aria-current={n === current ? "page" : undefined}
                className={`px-1 text-xs font-medium ${
                  n === current
                    ? "border-b-2 border-brand text-brand"
                    : "text-foreground hover:text-brand"
                }`}
              >
                {n}
              </button>
            ))}
            <span className="ml-1 text-[11px] text-muted-foreground">
              Page {current} of {pages}
            </span>
          </div>

          <button onClick={() => goTo(current + 1)} disabled={current >= pages} className={pageBtn}>
            Next →
          </button>
        </nav>
      )}
    </div>
  );
}
