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
import type { CompanyOption, Tag } from "@/lib/types";

const ALL = "all";
const FILTER_KEYS = ["q", "status", "company", "tag"];

export function EntriesFilters({
  companies = [],
  tags = [],
}: {
  companies?: CompanyOption[];
  tags?: Tag[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const hasFilters = FILTER_KEYS.some((key) => params.get(key));

  function replaceParams(update: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(window.location.search);
    update(next);
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function setParam(key: string, value: string) {
    replaceParams((next) => {
      if (value && value !== ALL) next.set(key, value);
      else next.delete(key);
    });
  }

  function clearFilters() {
    setQ("");
    replaceParams((next) => FILTER_KEYS.forEach((key) => next.delete(key)));
  }

  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => setParam("q", q.trim()), 300);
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
          placeholder="Search headlines..."
          aria-label="Search headlines"
          className="h-10 bg-card pl-9"
        />
      </div>

      <FilterSelect
        label="All statuses"
        width="w-32"
        value={params.get("status") ?? ALL}
        onChange={(v) => setParam("status", v)}
        options={[
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "archived", label: "Archived" },
        ]}
      />
      <FilterSelect
        label="All companies"
        width="w-64"
        value={params.get("company") ?? ALL}
        onChange={(v) => setParam("company", v)}
        options={companies.map((c) => ({ value: String(c.id), label: c.name }))}
      />
      <FilterSelect
        label="All tags"
        width="w-36"
        value={params.get("tag") ?? ALL}
        onChange={(v) => setParam("tag", v)}
        options={tags.map((t) => ({ value: String(t.id), label: t.name }))}
      />

      {hasFilters && (
        <Button variant="ghost" className="h-10 text-muted-foreground" onClick={clearFilters}>
          <X />
          Clear filters
        </Button>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  width,
  value,
  onChange,
  options,
}: {
  label: string;
  width: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className={`h-10! bg-card ${width}`}>
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent position="popper" className="rounded-none [&_*]:rounded-none w-(--radix-select-trigger-width) min-w-0">
        <SelectItem value={ALL}>{label}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
