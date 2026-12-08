"use client";

import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function TagFilter({
  options,
  selected,
  onChange,
}: {
  options: { name: string; count: number }[];
  selected: string[];
  onChange: (tags: string[]) => void;
}) {
  const label = "Choose tags";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex h-9 w-[180px] items-center justify-between border border-input bg-transparent px-3 text-xs dark:border-white/20">
        {label}
        <ChevronDown className="size-4 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={4}
        className="w-(--radix-dropdown-menu-trigger-width) min-w-0 rounded-none"
        >
        {options.length === 0 && (
          <p className="px-2 py-1.5 text-xs text-muted-foreground">No tags yet</p>
        )}
        {options.map((t) => (
          <DropdownMenuCheckboxItem
            key={t.name}
            checked={selected.includes(t.name)}
            onCheckedChange={(on) =>
              onChange(on ? [...selected, t.name] : selected.filter((n) => n !== t.name))
            }
            onSelect={(e) => e.preventDefault()}
            className="text-xs"
          >
            {t.name}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}