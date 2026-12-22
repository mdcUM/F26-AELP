"use client";

import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const ALL = "all";

export type FilterOption = { value: string; label: string; count?: number };

// Shared by every public filter and sort dropdown, including TagFilter. The menu opens at the
// same width as its box.
export const filterTriggerClass =
  "flex h-8 w-full items-center justify-between gap-2 border border-input bg-transparent px-3 text-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:border-navy dark:border-white/20 dark:data-[state=open]:border-white/60";
export const filterMenuClass =
  "max-h-80 w-(--radix-dropdown-menu-trigger-width) rounded-none [&_*]:rounded-none";

/** A single-choice dropdown that looks like TagFilter. The trigger shows the current choice. */
export function ChoiceMenu({
  label,
  placeholder,
  options,
  value,
  onValueChange,
  className = "sm:w-[165px]",
}: {
  label: string;
  /** Shown on the trigger while nothing is filtered, e.g. "Choose date". */
  placeholder?: string;
  options: FilterOption[];
  value: string;
  onValueChange: (value: string) => void;
  className?: string;
}) {
  const selected = options.find((option) => option.value === value)?.label ?? value;
  const text = placeholder && value === ALL ? placeholder : selected;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${selected}`}
        className={`${filterTriggerClass} ${className}`}
      >
        <span className="truncate">{text}</span>
        <ChevronDown className="size-4 shrink-0 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={4} className={filterMenuClass}>
        <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
          {options.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value} className="text-sm">
              {option.label}
              {option.count !== undefined && ` (${option.count})`}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A filter with an "all" choice. Renders nothing when there is nothing to choose from. */
export function FilterSelect({
  allLabel,
  options,
  ...props
}: Omit<React.ComponentProps<typeof ChoiceMenu>, "placeholder"> & {
  placeholder: string;
  allLabel: string;
}) {
  if (options.length === 0) return null;
  return <ChoiceMenu options={[{ value: ALL, label: allLabel }, ...options]} {...props} />;
}

export type ActiveFilter = { label: string; clear: () => void };

/** The chosen filters as removable chips, with a way to clear them all. */
export function ActiveFilters({
  filters,
  onClearAll,
}: {
  filters: ActiveFilter[];
  onClearAll: () => void;
}) {
  if (filters.length === 0) return null;

  return (
    <>
      {filters.map(({ label, clear }) => (
        <button
          key={label}
          type="button"
          onClick={clear}
          aria-label={`Remove filter: ${label}`}
          className="inline-flex items-center gap-1.5 bg-gray-100 px-2.5 py-1 text-[13px] font-medium text-gray-800 hover:bg-gray-300 dark:bg-white/15 dark:text-white"
        >
          {label} ×
        </button>
      ))}
      {filters.length > 1 && (
        <button
          type="button"
          onClick={onClearAll}
          className="text-[13px] font-semibold text-brand hover:underline"
        >
          Clear all
        </button>
      )}
    </>
  );
}
