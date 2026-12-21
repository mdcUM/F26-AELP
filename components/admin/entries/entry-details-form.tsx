"use client";

import { useState } from "react";
import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LinkListEditor } from "@/components/admin/companies/link-list-editor";
import type { EntryErrors } from "@/lib/entries/validation";
import type { EntryInput } from "@/lib/types";
import { isValidUrl } from "@/lib/utils";

type Props = {
  entry: EntryInput;
  errors: EntryErrors;
  onChange: <K extends keyof EntryInput>(key: K, value: EntryInput[K]) => void;
};

const inputClass = "h-10 px-3";

const textareaClass =
  "min-h-24 w-full border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive";

export function EntryDetailsForm({ entry, errors, onChange }: Props) {
  const [linkTouched, setLinkTouched] = useState(false);
  const link = entry.source_link.trim();
  const linkError =
    link && isValidUrl(link)
      ? undefined
      : (errors.source_link ??
        (linkTouched && link ? "Use a full link like https://www.npr.org/article." : undefined));

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Entry details</CardTitle>
        <CardDescription>Clear, factual copy helps readers understand what happened.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <Field id="headline" label="Headline" required error={errors.headline}>
          <Input
            id="headline"
            className={inputClass}
            aria-invalid={!!errors.headline}
            value={entry.headline}
            onChange={(e) => onChange("headline", e.target.value)}
          />
        </Field>

        <Field id="summary" label="Summary" required error={errors.summary}>
          <textarea
            id="summary"
            className={textareaClass}
            aria-invalid={!!errors.summary}
            value={entry.summary}
            onChange={(e) => onChange("summary", e.target.value)}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-[1fr_220px]">
          <Field id="source_link" label="Link to article" required error={linkError}>
            <Input
              id="source_link"
              type="url"
              placeholder="https://"
              className={inputClass}
              aria-invalid={!!linkError}
              value={entry.source_link}
              onChange={(e) => onChange("source_link", e.target.value)}
              onBlur={() => setLinkTouched(true)}
            />
          </Field>

          <Field id="date" label="Date" required error={errors.date}>
            <DatePicker
              id="date"
              value={entry.date}
              invalid={!!errors.date}
              onChange={(date) => onChange("date", date)}
            />
          </Field>
        </div>

        <div className="grid gap-2">
          <p className="text-sm leading-none font-medium">Related links</p>
          <p className="text-xs text-muted-foreground">
            Other articles or documents to cite, shown under the entry. Drag to set the order.
          </p>
          <LinkListEditor
            id="related-links"
            links={entry.related_links}
            onChange={(links) => onChange("related_links", links)}
            showErrors={Boolean(errors.related_links)}
            titlePlaceholder="Reuters"
          />
        </div>
      </CardContent>
    </Card>
  );
}

function DatePicker({
  id,
  value,
  invalid,
  onChange,
}: {
  id: string;
  value: string;
  invalid: boolean;
  onChange: (date: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = value ? parseISO(value) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          aria-invalid={invalid}
          className="h-10 w-full justify-start px-3 font-normal"
        >
          <CalendarIcon className="text-muted-foreground" />
          {selected ? (
            format(selected, "MMMM d, yyyy")
          ) : (
            <span className="text-muted-foreground">Pick a date</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="rounded-none [&_*]:rounded-none w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected}
          captionLayout="dropdown"
          onSelect={(date) => {
            onChange(date ? format(date, "yyyy-MM-dd") : "");
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
