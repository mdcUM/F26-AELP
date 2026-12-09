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

const FILTER_KEYS = ["q", "usage", "entriesMin", "entriesMax", "after", "before"];
const ALL = "all";

export function TagsFilters({ maxEntries }: { maxEntries: number }) {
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

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-60 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tags..."
          aria-label="Search tags"
          className="h-10 bg-card pl-9"
        />
      </div>

      <Select
        value={params.get("usage") ?? ALL}
        onValueChange={(value) => update({ usage: value === ALL ? undefined : value })}
      >
        <SelectTrigger aria-label="Usage" className="h-10! w-36 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className="rounded-none [&_*]:rounded-none w-(--radix-select-trigger-width) min-w-0">
          <SelectItem value={ALL}>All tags</SelectItem>
          <SelectItem value="used">In use</SelectItem>
          <SelectItem value="unused">Unused</SelectItem>
        </SelectContent>
      </Select>

      <NumberRangeFilter
        noun="entries"
        min={params.get("entriesMin") ?? ""}
        max={params.get("entriesMax") ?? ""}
        highest={maxEntries}
        onChange={(range) => update({ entriesMin: range.min, entriesMax: range.max })}
      />

      <DateRangeFilter
        after={params.get("after") ?? ""}
        before={params.get("before") ?? ""}
        onChange={(range) => update({ after: range.after, before: range.before })}
      />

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
