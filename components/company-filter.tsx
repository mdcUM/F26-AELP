"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function CompanyFilter({
  total,
  options,
  value = "all",
  onValueChange,
}: {
  total: number;
  options: { value: string; label: string; count: number }[];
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
      {options.map((c) =>  (
        <ToggleGroupItem key={c.value} value={c.value}>
          {c.label}{" "}
          <span className="ml-1.5 font-normal opacity-60">{c.count}</span>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
