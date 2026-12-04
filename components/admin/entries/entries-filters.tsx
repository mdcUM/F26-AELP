"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CompanyOption, Tag } from "@/lib/types";

// Radix Select can't use "" as a value, so "all" stands for "no filter".
const ALL = "all";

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

  // Filters live in the URL so the server page can read them; any change goes back to page 1.
  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value && value !== ALL) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Wait for a pause in typing before searching.
  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => setParam("q", q.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-wrap items-center gap-3 border-b p-4">
      <div className="relative min-w-60 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search entries..."
          aria-label="Search entries"
          className="h-10 pl-9"
        />
      </div>

      <FilterSelect
        label="All statuses"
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
        value={params.get("company") ?? ALL}
        onChange={(v) => setParam("company", v)}
        options={companies.map((c) => ({ value: String(c.id), label: c.name }))}
      />
      <FilterSelect
        label="All tags"
        value={params.get("tag") ?? ALL}
        onChange={(v) => setParam("tag", v)}
        options={tags.map((t) => ({ value: String(t.id), label: t.name }))}
      />
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label} className="h-10! w-44">
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent position="popper">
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
