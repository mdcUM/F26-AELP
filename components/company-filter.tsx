"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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
    <Select value={value} onValueChange={(v) => onValueChange?.(v)}>
      <SelectTrigger className="h-9 w-[220px] rounded-none text-xs dark:border-white/20">
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        position="popper"
        sideOffset={4}
        className="w-(--radix-select-trigger-width) min-w-0 rounded-none"
      >
        <SelectItem value="all">All companies ({total})</SelectItem>
        {options.map((c) => (
          <SelectItem key={c.value} value={c.value}>
            {c.label} ({c.count})
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
