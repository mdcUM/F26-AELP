"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DateRangeFilter, NumberRangeFilter } from "@/components/admin/range-filters";

const FILTER_KEYS = ["q", "articlesMin", "articlesMax", "after", "before", "profile"];
const ALL = "all";

export function CompaniesFilters({ maxArticles }: { maxArticles: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const hasFilters = FILTER_KEYS.some((key) => params.get(key));

  function update(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update({ q: q.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const after = params.get("after") ?? "";
  const before = params.get("before") ?? "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-60 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search companies..."
          aria-label="Search companies"
          className="h-10 bg-card pl-9"
        />
      </div>

      <NumberRangeFilter
        noun="articles"
        min={params.get("articlesMin") ?? ""}
        max={params.get("articlesMax") ?? ""}
        highest={maxArticles}
        onChange={(range) => update({ articlesMin: range.min, articlesMax: range.max })}
      />

      <DateRangeFilter
        after={after}
        before={before}
        onChange={(range) => update({ after: range.after, before: range.before })}
      />

      <Select
        value={params.get("profile") ?? ALL}
        onValueChange={(value) => update({ profile: value === ALL ? undefined : value })}
      >
        <SelectTrigger aria-label="Profile status" className="h-10! w-40 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className="rounded-none [&_*]:rounded-none w-(--radix-select-trigger-width) min-w-0">
          <SelectItem value={ALL}>All profiles</SelectItem>
          <SelectItem value="complete">Complete</SelectItem>
          <SelectItem value="incomplete">Incomplete</SelectItem>
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          className="h-10 text-muted-foreground"
          onClick={() => {
            setQ("");
            update(Object.fromEntries(FILTER_KEYS.map((key) => [key, undefined])));
          }}
        >
          <X />
          Clear filters
        </Button>
      )}
    </div>
  );
}
