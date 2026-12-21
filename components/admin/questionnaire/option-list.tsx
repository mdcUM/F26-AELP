"use client";

import { useRef } from "react";
import { ArrowDownAZ, Plus, X } from "lucide-react";
import { SortableList } from "@/components/admin/sortable-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LIMITS } from "@/lib/questionnaire/config";
import { newKey, type DraftOption } from "./draft";

export function OptionList({
  id,
  options,
  disabled,
  onChange,
}: {
  id: string;
  options: DraftOption[];
  disabled: boolean;
  onChange: (options: DraftOption[]) => void;
}) {
  // The row to put the cursor in once it's on the page.
  const focusKey = useRef<string | null>(null);
  const full = options.length >= LIMITS.options;

  /** Adds rows after `index`, or replaces that row's text and adds the rest after it. */
  function insert(index: number, values: string[], replace = false) {
    const added = values.map((value) => ({ key: newKey(), value }));
    focusKey.current = added[added.length - 1].key;
    onChange(
      [...options.slice(0, replace ? index : index + 1), ...added, ...options.slice(index + 1)].slice(
        0,
        LIMITS.options,
      ),
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm font-medium">
          Choices <span className="font-normal text-muted-foreground">({options.length})</span>
        </p>
        {!disabled && (
          <p className="text-xs text-muted-foreground">
            Press Enter for a new row, or paste a list with one choice per line.
          </p>
        )}
      </div>
      <SortableList
        id={`options-${id}`}
        items={options}
        keyOf={(option) => option.key}
        nameOf={(option, i) => option.value || `choice ${i + 1}`}
        onReorder={onChange}
        disabled={disabled}
        className="max-h-96 overflow-y-auto border empty:hidden"
        rowClassName="border-b px-1.5 py-1 last:border-b-0"
      >
        {(option, i) => (
          <div className="flex items-center gap-1">
            <Input
              ref={(node) => {
                if (node && focusKey.current === option.key) {
                  focusKey.current = null;
                  node.focus();
                }
              }}
              aria-label={`Choice ${i + 1}`}
              value={option.value}
              maxLength={LIMITS.label}
              onChange={(e) =>
                onChange(options.map((o) => (o === option ? { ...o, value: e.target.value } : o)))
              }
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                e.preventDefault();
                if (!full) insert(i, [""]);
              }}
              onPaste={(e) => {
                const lines = e.clipboardData
                  .getData("text")
                  .split(/\r?\n/)
                  .map((line) => line.trim())
                  .filter(Boolean);
                if (lines.length < 2) return;
                e.preventDefault();
                insert(i, lines, !option.value.trim());
              }}
              className="h-9 border-transparent px-2 hover:border-input"
            />
            {!disabled && (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Remove ${option.value || `choice ${i + 1}`}`}
                title="Remove"
                onClick={() => onChange(options.filter((o) => o !== option))}
                className="h-9 text-muted-foreground hover:text-[#B92E36]"
              >
                <X />
              </Button>
            )}
          </div>
        )}
      </SortableList>
      {!disabled && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={full}
            onClick={() => insert(options.length - 1, [""])}
          >
            <Plus />
            Add choice
          </Button>
          {options.length > 1 && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onChange([...options].sort((a, b) => a.value.localeCompare(b.value)))}
            >
              <ArrowDownAZ />
              Sort A to Z
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
