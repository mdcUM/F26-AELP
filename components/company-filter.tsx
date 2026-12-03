"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { companyFilters } from "@/lib/mock-data";

export function CompanyFilter({
  total,
  value = "all",
  onValueChange,
}: {
  total: number;
  value?: string;
  onValueChange?: (v: string) => void;
}) {
  return (
    <ToggleGroup
      type="single"
      value={value}
      onValueChange={(v) => v && onValueChange?.(v)}
      variant="outline"
      size="sm"
      className="flex flex-row flex-wrap justify-start gap-2"
    >
      <ToggleGroupItem value="all">
        All companies{" "}
        <span className="ml-1.5 font-normal opacity-60">{total}</span>
      </ToggleGroupItem>
      {companyFilters.map((c) => (
        <ToggleGroupItem key={c.value} value={c.value}>
          {c.label}{" "}
          <span className="ml-1.5 font-normal opacity-60">{c.count}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
