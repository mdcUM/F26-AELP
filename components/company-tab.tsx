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

export function CompanyTab({ companies }: { companies: CompanyCardData[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("articles");

  // TODO: replace with a better search (e.g. Elasticsearch) later
  const visible = companies
    .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()))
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
          placeholder="Search companies (e.g. Amazon, Meta, Google)"
          className="h-11 rounded-none border-navy pl-10 text-sm dark:border-white/30"
        />
      </div>

      {/* count + sort */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {visible.length} companies ·{" "}
          {visible.reduce((n, c) => n + c.articles, 0)} articles
        </span>
        <Select value={sort} onValueChange={setSort}>
          <SelectTrigger className="h-9 w-[170px] rounded-none text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="articles">Sort: Most articles</SelectItem>
            <SelectItem value="name">Sort: A to Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {visible.map((c) => (
          <CompanyCard key={c.slug} c={c} />
        ))}
      </div>
    </div>
  );
}