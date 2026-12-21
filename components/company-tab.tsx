"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { CompanyCard } from "@/components/company-card";
import type { CompanyCardData } from "@/lib/mock-data";
import {
  ActiveFilters,
  ALL,
  ChoiceMenu,
  FilterSelect,
  type ActiveFilter,
} from "@/components/filter-select";
import { countOptions, dateMatcher, dateOptions } from "@/lib/public-filters";
import { TagFilter } from "@/components/tag-filter";
import type { HiddenKey } from "@/lib/settings/options";

const SORTS = [
  { value: "articles", label: "Sort: Most articles" },
  { value: "name", label: "Sort: A to Z" },
];

export function CompanyTab({
  companies,
  hidden,
}: {
  companies: CompanyCardData[];
  /** Filters turned off in Settings. */
  hidden: HiddenKey[];
}) {
  const shown = (key: HiddenKey) => !hidden.includes(key);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("articles");
  const [tags, setTags] = useState<string[]>([]);
  const [industry, setIndustry] = useState(ALL);
  const [date, setDate] = useState(ALL);

  const options = useMemo(
    () => ({
      industry: countOptions(companies.map((c) => c.industry)),
      date: dateOptions(companies.map((c) => c.latestDate)),
      tags: countOptions(companies.flatMap((c) => c.allTags)).map((o) => ({
        name: o.value,
        count: o.count ?? 0,
      })),
    }),
    [companies],
  );

  function clearFilters() {
    setIndustry(ALL);
    setDate(ALL);
    setTags([]);
  }

  const dateLabel = options.date.find((o) => o.value === date)?.label ?? date;
  const active: ActiveFilter[] = [
    ...(industry !== ALL ? [{ label: industry, clear: () => setIndustry(ALL) }] : []),
    ...(date !== ALL ? [{ label: `Latest article: ${dateLabel}`, clear: () => setDate(ALL) }] : []),
    ...tags.map((t) => ({ label: t, clear: () => setTags(tags.filter((name) => name !== t)) })),
  ];

  const inDateRange = date === ALL ? null : dateMatcher(date);

  // TODO: replace with a better search (e.g. Elasticsearch) later
  const visible = companies
    .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    .filter((c) => industry === ALL || c.industry === industry)
    .filter((c) => !inDateRange || inDateRange(c.latestDate))
    // A company has to have every selected tag, though not all on the same article.
    .filter((c) => tags.every((t) => c.allTags.includes(t)))
    .sort((a, b) =>
      sort === "articles" ? b.articles - a.articles : a.name.localeCompare(b.name),
    );

  return (
    <div className="flex flex-col gap-4">
      {/* search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search companies"
          className="h-11 rounded-none border-navy pl-10 text-sm dark:border-white/30"
        />
      </div>

      {/* filters, sort */}
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        {shown("companies.industry") && (
          <FilterSelect
            label="Industry"
            placeholder="Choose industry"
            allLabel="All industries"
            options={options.industry}
            value={industry}
            onValueChange={setIndustry}
            className="w-full sm:w-[160px]"
          />
        )}
        {shown("companies.tags") && (
          <TagFilter options={options.tags} selected={tags} onChange={setTags} />
        )}
        {shown("companies.date") && (
          <FilterSelect
            label="Latest article"
            placeholder="Choose latest article"
            allLabel="Any date"
            options={options.date}
            value={date}
            onValueChange={setDate}
            className="w-full sm:w-[180px]"
          />
        )}
        <ChoiceMenu
          label="Sort companies"
          options={SORTS}
          value={sort}
          onValueChange={setSort}
          className="col-start-2 w-full sm:ml-auto sm:w-[165px]"
        />
      </div>

      {/* count, chosen filters */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
        <span>
          Showing {visible.length} {visible.length === 1 ? "company" : "companies"}
        </span>
        <ActiveFilters filters={active} onClearAll={clearFilters} />
      </div>

      {visible.length === 0 && (
        <p className="border-y border-border py-12 text-center text-sm text-muted-foreground">
          No companies match these filters.{" "}
          <button
            className="font-semibold text-brand underline"
            onClick={() => {
              setQuery("");
              clearFilters();
            }}
          >
            Clear filters
          </button>
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {visible.map((c) => (
          <CompanyCard
            key={c.slug}
            c={c}
            onTagClick={
              shown("companies.tags")
                ? (t) => {
                    if (!tags.includes(t)) setTags([...tags, t]);
                  }
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}