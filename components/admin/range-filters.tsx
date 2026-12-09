"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import type { DateRange } from "react-day-picker";
import { CalendarIcon, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const triggerClass = "h-10 bg-card px-3 font-normal";

export function NumberRangeFilter({
  noun,
  min,
  max,
  highest,
  onChange,
}: {
  noun: string;
  min: string;
  max: string;
  highest: number;
  onChange: (range: { min?: string; max?: string }) => void;
}) {
  const label =
    min && max
      ? `${noun[0].toUpperCase()}${noun.slice(1)}: ${min}–${max}`
      : min
        ? `${noun[0].toUpperCase()}${noun.slice(1)}: ${min}+`
        : max
          ? `${noun[0].toUpperCase()}${noun.slice(1)}: up to ${max}`
          : `${noun[0].toUpperCase()}${noun.slice(1)}: any`;

  return (
    // modal: clicking away only closes this, instead of also opening the table row underneath.
    <Popover modal>
      <PopoverTrigger asChild>
        <Button variant="outline" className={`${triggerClass} min-w-44 justify-between`}>
          {label}
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="rounded-none [&_*]:rounded-none flex w-64 flex-col gap-4 p-4">
        <span className="text-sm font-medium">Number of {noun}</span>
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

export function DateRangeFilter({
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
  const [draft, setDraft] = useState<DateRange | undefined>(from || to ? { from, to } : undefined);
  const short = (date: Date) => format(date, "MMM d, yyyy");
  const label =
    from && to
      ? after === before
        ? short(from)
        : `${short(from)} – ${short(to)}`
      : from
        ? `After ${short(from)}`
        : to
          ? `Before ${short(to)}`
          : "Any date added";

  function commit(range: DateRange | undefined) {
    const nextAfter = range?.from ? format(range.from, "yyyy-MM-dd") : undefined;
    const nextBefore = range?.to ? format(range.to, "yyyy-MM-dd") : undefined;
    if ((nextAfter ?? "") === after && (nextBefore ?? "") === before) return;
    onChange({ after: nextAfter, before: nextBefore });
  }

  return (
    <Popover
      modal
      onOpenChange={(open) => {
        if (open) setDraft(from || to ? { from, to } : undefined);
        else commit(draft);
      }}
    >
      <PopoverTrigger asChild>
        <Button variant="outline" className={`${triggerClass} min-w-48 justify-between`}>
          <span className="flex items-center gap-2">
            <CalendarIcon className="text-muted-foreground" />
            {label}
          </span>
          <ChevronDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="rounded-none [&_*]:rounded-none flex w-auto flex-col gap-2 p-3">
        <span className="px-1 text-sm font-medium">Date added</span>
        <Calendar
          mode="range"
          selected={draft}
          defaultMonth={draft?.from ?? draft?.to}
          resetOnSelect
          disabled={{ after: new Date() }}
          onSelect={(range) => {
            setDraft(range);
            // Apply once the range is complete or cleared; a half-picked range
            // is applied when the popover closes.
            if (!range || (range.from && range.to)) commit(range);
          }}
          className="p-0"
        />
        {(from || to || draft) && (
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => {
              setDraft(undefined);
              onChange({});
            }}
          >
            Reset
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
