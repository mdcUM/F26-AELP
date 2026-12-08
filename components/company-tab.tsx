"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CompanyCard } from "@/components/company-card";
import type { CompanyCardData } from "@/lib/mock-data";
import { useMemo } from "react";
import { TagFilter } from "@/components/tag-filter";

export function CompanyTab({ companies }: { companies: CompanyCardData[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("articles");
  const [tags, setTags] = useState<string[]>([]);
  const tagOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of companies) {
      for (const t of c.allTags ?? c.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    return [...counts]
      .sort((x, y) => x[0].localeCompare(y[0]))
      .map(([name, count]) => ({ name, count }));
  }, [companies]);

  // TODO: replace with a better search (e.g. Elasticsearch) later
  const visible = companies
    .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
    .filter((c) => tags.length === 0 || tags.some((t) => (c.allTags ?? c.tags).includes(t)))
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

      {/* count + sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TagFilter options={tagOptions} selected={tags} onChange={setTags} />
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="h-9 w-[170px] rounded-none text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent
            position="popper"
            sideOffset={4}
            className="w-(--radix-select-trigger-width) min-w-0 rounded-none"
          >
            <SelectItem value="articles">Sort: Most articles</SelectItem>
            <SelectItem value="name">Sort: A to Z</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>
          Showing {visible.length} companies 
        </span>
        {tags.map((t) => (
          <button
            key={t}
            onClick={() => setTags(tags.filter((n) => n !== t))}
            className="inline-flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 text-[9px] font-medium text-gray-800 hover:bg-gray-300 dark:bg-white/15 dark:text-white"
          >
            {t} ×
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {visible.map((c) => (
          <CompanyCard
            key={c.slug}
            c={c}
            onTagClick={(t) => {
              if (!tags.includes(t)) setTags([...tags, t]);
            }}
          />
        ))}
      </div>
    </div>
  );
}