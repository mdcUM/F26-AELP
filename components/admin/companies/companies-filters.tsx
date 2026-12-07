"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { format, parseISO } from "date-fns";
import { CalendarIcon, ChevronDown, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const FILTER_KEYS = ["q", "articlesMin", "articlesMax", "after", "before", "profile"];
const ALL = "all";
const triggerClass = "h-10 bg-card px-3 font-normal";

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

      <ArticleRange
        min={params.get("articlesMin") ?? ""}
        max={params.get("articlesMax") ?? ""}
        highest={maxArticles}
        onChange={(range) => update({ articlesMin: range.min, articlesMax: range.max })}
      />

      <DateAddedFilter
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

function ArticleRange({
  min,
  max,
  highest,
  onChange,
}: {
  min: string;
  max: string;
  highest: number;
  onChange: (range: { min?: string; max?: string }) => void;
}) {
  const label =
    min && max
      ? `Articles: ${min}–${max}`
      : min
        ? `Articles: ${min}+`
        : max
          ? `Articles: up to ${max}`
          : "Any article count";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className={`${triggerClass} min-w-44 justify-between`}>
          {label}
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="rounded-none [&_*]:rounded-none flex w-64 flex-col gap-4 p-4">
        <span className="text-sm font-medium">Number of articles</span>
        <div className="grid grid-cols-2 gap-3">
          <NumberBound
            label="Min"
            value={min}
            placeholder="0"
            max={max}
            onChange={(value) => onChange({ min: value, max: max || undefined })}
          />
          <NumberBound
            label="Max"
            value={max}
            placeholder={String(highest)}
            min={min}
            onChange={(value) => onChange({ min: min || undefined, max: value })}
          />
        </div>
        {(min || max) && (
          <Button variant="ghost" size="sm" className="self-start" onClick={() => onChange({})}>
            Reset
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

function NumberBound({
  label,
  value,
  placeholder,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  min?: string;
  max?: string;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
      {label}
      <Input
        type="number"
        inputMode="numeric"
        step={1}
        min={min || 0}
        max={max || undefined}
        defaultValue={value}
        key={value}
        placeholder={placeholder}
        onBlur={(e) => {
          const n = e.target.value === "" ? undefined : Math.max(0, Math.floor(Number(e.target.value)));
          const next = n === undefined || Number.isNaN(n) ? undefined : String(n);
          if ((next ?? "") !== value) onChange(next);
          else e.target.value = value;
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-9 text-sm text-foreground tabular-nums"
      />
    </label>
  );
}

function DateAddedFilter({
  after,
  before,
  onChange,
}: {
  after: string;
  before: string;
  onChange: (range: { after?: string; before?: string }) => void;
}) {
  const from = after ? parseISO(after) : undefined;
  const to = before ? parseISO(before) : undefined;
  const short = (date: Date) => format(date, "MMM d, yyyy");
  const label =
    from && to
      ? `${short(from)} – ${short(to)}`
      : from
        ? `After ${short(from)}`
        : to
          ? `Before ${short(to)}`
          : "Any date added";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className={`${triggerClass} min-w-48 justify-between`}>
          <span className="flex items-center gap-2">
            <CalendarIcon className="text-muted-foreground" />
            {label}
          </span>
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="rounded-none [&_*]:rounded-none flex w-80 flex-col gap-4 p-4">
        <span className="text-sm font-medium">Date added</span>
        <div className="grid grid-cols-2 gap-3">
          <DateBound
            label="From"
            value={after}
            max={before}
            onChange={(date) => onChange({ after: date, before: before || undefined })}
          />
          <DateBound
            label="To"
            value={before}
            min={after}
            onChange={(date) => onChange({ after: after || undefined, before: date })}
          />
        </div>
        {(from || to) && (
          <Button variant="ghost" size="sm" className="self-start" onClick={() => onChange({})}>
            Reset
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}

function DateBound({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (date: string | undefined) => void;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-xs text-muted-foreground">
      {label}
      <Input
        type="date"
        defaultValue={value}
        key={value}
        min={min || undefined}
        max={max || undefined}
        onBlur={(e) => {
          const date = e.target.value;
          if (date !== value) onChange(date || undefined);
        }}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-9 text-sm text-foreground"
      />
    </label>
  );
}
