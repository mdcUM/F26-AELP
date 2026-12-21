"use client";

import { useMemo, useState, useRef } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  ActiveFilters,
  ALL,
  ChoiceMenu,
  FilterSelect,
  type ActiveFilter,
} from "@/components/filter-select";
import { RelatedLinks } from "@/components/related-links";
import { TagFilter } from "@/components/tag-filter";

import { countOptions, dateMatcher, dateOptions, sourceOf } from "@/lib/public-filters";
import type { PublicArticle } from "@/lib/articles/queries";
import { tagStyle } from "@/lib/tags/colors";
import type { HiddenKey } from "@/lib/settings/options";
import { useHybridSearch } from "@/lib/use-hybrid-search";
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

const PAGE_SIZE = 10;
const ARTICLE_SORTS = [
  { value: "best", label: "Sort: Best match" },
  { value: "new", label: "Sort: Newest first" },
  { value: "old", label: "Sort: Oldest first" },
];
const COMPANY_ARTICLE_SORTS = [
  { value: "new", label: "Sort: Newest first" },
  { value: "old", label: "Sort: Oldest first" },
];

/** First, last, and the pages next to the current one; null where some are skipped. */
function pageNumbers(current: number, pages: number): (number | null)[] {
  const shown = Array.from({ length: pages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pages || Math.abs(n - current) <= 1,
  );
  return shown.flatMap((n, i) => (i > 0 && n - shown[i - 1] > 1 ? [null, n] : [n]));
}

export function ArticleList({
  articles,
  companyName,
  hidden,
  hybridSearch = false,
}: {
  articles: PublicArticle[];
  /** Filters turned off in Settings. */
  hidden: HiddenKey[];
  /** Set on a company's own page: drops the company filter and puts featured articles first. */
  companyName?: string;
  /** Enables the homepage's hybrid search RPC. */
  hybridSearch?: boolean;
}) {
  const shown = (key: HiddenKey) => !hidden.includes(key);
  const [company, setCompany] = useState(ALL);
  const [date, setDate] = useState(ALL);
  const [source, setSource] = useState(ALL);
  const [industry, setIndustry] = useState(ALL);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(hybridSearch ? "best" : "new");
  const [page, setPage] = useState(1);
  const [tags, setTags] = useState<string[]>([]);
  const search = useHybridSearch(query, hybridSearch);
  const articleScores = useMemo(
    () =>
      new Map(
        search.results
          .filter((result) => result.result_type === "article")
          .map((result) => [result.record_id, result]),
      ),
    [search.results],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const inDateRange = date === ALL ? null : dateMatcher(date);
    return articles
      .filter((a) => company === ALL || a.company?.name === company)
      .filter((a) => industry === ALL || a.company?.industry === industry)
      .filter((a) => source === ALL || sourceOf(a.source_link) === source)
      .filter((a) => !inDateRange || inDateRange(a.date))
      // An article has to have every selected tag.
      .filter((a) => tags.every((name) => a.tags.some((t) => t.name === name)))
      .filter(
        (a) =>
          !q ||
          (hybridSearch
            ? articleScores.has(a.id)
            : [a.headline, a.company?.name, a.summary, ...a.tags.map((t) => t.name)]
                .join(" ")
                .toLowerCase()
                .includes(q)),
      )
      .sort(
        (a, b) => {
          if (sort === "best" && articleScores.size > 0) {
            return (
              (articleScores.get(b.id)?.score ?? 0) -
              (articleScores.get(a.id)?.score ?? 0)
            );
          }
          return (
            (companyName && sort === "new" ? Number(b.isPinned) - Number(a.isPinned) : 0) ||
            (sort === "old"
              ? (a.date ?? "").localeCompare(b.date ?? "")
              : (b.date ?? "").localeCompare(a.date ?? ""))
          );
        },
      );
  }, [
    articles,
    articleScores,
    company,
    companyName,
    date,
    hybridSearch,
    industry,
    query,
    sort,
    source,
    tags,
  ]);

  const options = useMemo(
    () => ({
      company: countOptions(articles.map((a) => a.company?.name)),
      industry: countOptions(articles.map((a) => a.company?.industry)),
      source: countOptions(articles.map((a) => sourceOf(a.source_link))),
      date: dateOptions(articles.map((a) => a.date)),
      tags: countOptions(articles.flatMap((a) => a.tags.map((t) => t.name))).map((o) => ({
        name: o.value,
        count: o.count ?? 0,
      })),
    }),
    [articles],
  );

  // Any filter change starts again from the first page.
  function change<T>(set: (value: T) => void) {
    return (value: T) => {
      set(value);
      setPage(1);
    };
  }

  function clearFilters() {
    setCompany(ALL);
    setDate(ALL);
    setSource(ALL);
    setIndustry(ALL);
    setTags([]);
    setPage(1);
  }

  const active: ActiveFilter[] = [
    ...[
      { value: company, set: setCompany, label: company },
      { value: industry, set: setIndustry, label: industry },
      {
        value: date,
        set: setDate,
        label: options.date.find((o) => o.value === date)?.label ?? date,
      },
      { value: source, set: setSource, label: source },
    ]
      .filter((f) => f.value !== ALL)
      .map((f) => ({ label: f.label, clear: () => change(f.set)(ALL) })),
    ...tags.map((t) => ({
      label: t,
      clear: () => change(setTags)(tags.filter((name) => name !== t)),
    })),
  ];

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

      {/* filters, sort */}
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        {!companyName && shown("articles.company") && (
          <FilterSelect
            label="Company"
            placeholder="Choose company"
            allLabel={`All companies (${articles.length})`}
            options={options.company}
            value={company}
            onValueChange={change(setCompany)}
            className="w-full sm:w-[160px]"
          />
        )}
        {!companyName && shown("articles.industry") && (
          <FilterSelect
            label="Industry"
            placeholder="Choose industry"
            allLabel="All industries"
            options={options.industry}
            value={industry}
            onValueChange={change(setIndustry)}
            className="w-full sm:w-[150px]"
          />
        )}
        {shown("articles.tags") && (
          <TagFilter options={options.tags} selected={tags} onChange={change(setTags)} />
        )}
        {shown("articles.date") && (
          <FilterSelect
            label="Date"
            placeholder="Choose date"
            allLabel="Any date"
            options={options.date}
            value={date}
            onValueChange={change(setDate)}
            className="w-full sm:w-[130px]"
          />
        )}
        {shown("articles.source") && (
          <FilterSelect
            label="Source"
            placeholder="Choose source"
            allLabel="All sources"
            options={options.source}
            value={source}
            onValueChange={change(setSource)}
            className="w-full sm:w-[145px]"
          />
        )}
        <ChoiceMenu
          label="Sort articles"
          options={hybridSearch ? ARTICLE_SORTS : COMPANY_ARTICLE_SORTS}
          value={sort}
          onValueChange={change(setSort)}
          className="col-start-2 w-full sm:ml-auto sm:w-[165px]"
        />
      </div>

      {/* count, chosen filters */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
        <span>
          {search.loading
            ? "Searching articles…"
            : filtered.length
            ? `Showing ${start + 1}–${start + slice.length} of ${filtered.length} articles`
            : "Showing 0 articles"}
        </span>
        <ActiveFilters filters={active} onClearAll={clearFilters} />
      </div>
      {search.error && (
        <p role="alert" className="text-sm text-destructive">
          Search failed: {search.error}
        </p>
      )}

      {/* list */}
      <ol className="border-t border-border">
        {slice.length === 0 && !search.loading && (
          <li className="border-b border-border py-12 text-center text-sm text-muted-foreground">
            No articles match these filters.{" "}
            <button
              className="font-semibold text-brand underline"
              onClick={() => {
                setQuery("");
                clearFilters();
              }}
            >
              Clear filters
            </button>
          </li>
        )}
        {slice.map((a) => {
          const [y, m, d] = (a.date ?? "").split("-");
          const match = articleScores.get(a.id);
          const headline = hybridSearch && match ? match.title : a.headline;
          const summary = hybridSearch && match ? match.snippet : a.summary;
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
                      style={tagStyle(t)}
                      disabled={!shown("articles.tags")}
                      onClick={() => {
                        if (!tags.includes(t.name)) setTags([...tags, t.name]);
                        setPage(1);
                      }}
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-medium enabled:hover:opacity-80"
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
                    {headline}
                  </a>
                </h2>
                <p className="max-w-[870px] text-xs leading-relaxed text-muted-foreground [overflow-wrap:anywhere]">
                  {summary}
                </p>
                {a.source_link && (
                  <a
                    href={a.source_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2.5 inline-block text-[9px] font-bold uppercase tracking-wider text-brand hover:underline"
                  >
                    Reported by {sourceOf(a.source_link) ?? "source"} ↗
                  </a>
                )}
                {a.relatedLinks.length > 0 && (
                  <div className="mt-1.5">
                    <RelatedLinks links={a.relatedLinks} />
                  </div>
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
            {pageNumbers(current, pages).map((n, i) =>
              n === null ? (
                <span key={`gap-${i}`} className="text-xs text-muted-foreground">
                  …
                </span>
              ) : (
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
              ),
            )}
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
