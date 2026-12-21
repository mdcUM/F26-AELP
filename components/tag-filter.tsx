"use client";

import { ChevronDown } from "lucide-react";
import { filterMenuClass, filterTriggerClass } from "@/components/filter-select";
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
      <DropdownMenuTrigger className={`${filterTriggerClass} w-full sm:w-[130px]`}>
        {label}
        <ChevronDown className="size-4 shrink-0 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={4}
        className={filterMenuClass}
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