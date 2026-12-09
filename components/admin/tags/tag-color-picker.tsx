"use client";

import { useState } from "react";
import { Check, Plus } from "lucide-react";
import { HexColorPicker } from "react-colorful";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { normalizeHex, tagPalette, textColorOn } from "@/lib/tags/colors";

const swatchClass =
  "flex aspect-square items-center justify-center border border-foreground/15 outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function TagColorPicker({
  value,
  onChange,
  usedColors,
}: {
  value: string;
  onChange: (color: string) => void;
  /** Colors existing tags have, so custom ones show up next to the defaults. */
  usedColors: string[];
}) {
  const palette = tagPalette([...usedColors, value]);
  const [customOpen, setCustomOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const custom = normalizeHex(draft);

  function applyCustom() {
    if (!custom) return;
    onChange(custom);
    setCustomOpen(false);
  }

  return (
    <div role="group" aria-label="Tag color" className="grid grid-cols-8 gap-1.5">
      {palette.map((color) => (
        <button
          key={color}
          type="button"
          aria-label={`Color ${color}`}
          aria-pressed={color === value}
          title={color}
          onClick={() => onChange(color)}
          style={{ backgroundColor: color, color: textColorOn(color) }}
          className={`${swatchClass} ${color === value ? "ring-2 ring-foreground ring-offset-1 ring-offset-background" : "hover:border-foreground/50"}`}
        >
          {color === value && <Check aria-hidden className="size-4" />}
        </button>
      ))}

      <Popover
        open={customOpen}
        onOpenChange={(open) => {
          setCustomOpen(open);
          if (open) setDraft(value);
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Choose another color"
            title="Choose another color"
            className={`${swatchClass} border-dashed border-foreground/40 text-muted-foreground hover:border-foreground hover:text-foreground`}
          >
            <Plus aria-hidden className="size-4" />
          </button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-60 gap-3 rounded-none p-3 [&_*]:rounded-none [&_.react-colorful>div]:rounded-none!">
          <HexColorPicker
            color={custom ?? value}
            onChange={setDraft}
            style={{ width: "100%", height: 170 }}
          />
          <div className="flex items-center gap-2">
            <span
              aria-hidden
              style={{ backgroundColor: custom ?? "transparent" }}
              className="size-9 shrink-0 border border-foreground/15"
            />
            <div className="relative flex-1">
              <span
                aria-hidden
                className="absolute top-1/2 left-2.5 -translate-y-1/2 text-sm text-muted-foreground"
              >
                #
              </span>
              <Input
                aria-label="Hex code"
                aria-invalid={!custom}
                value={draft.replace(/^#/, "")}
                spellCheck={false}
                autoComplete="off"
                onChange={(e) =>
                  setDraft(`#${e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6)}`)
                }
                onKeyDown={(e) => {
                  if (e.key !== "Enter") return;
                  e.preventDefault();
                  applyCustom();
                }}
                className="h-9 pl-6 font-mono text-sm uppercase"
              />
            </div>
          </div>
          <Button
            type="button"
            disabled={!custom}
            onClick={applyCustom}
            className="bg-[#B92E36] text-white hover:bg-[#A8262E]"
          >
            Use this color
          </Button>
        </PopoverContent>
      </Popover>
    </div>
  );
}
