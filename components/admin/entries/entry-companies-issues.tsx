"use client";

import { Pin, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { tagColor } from "@/lib/entries/tag-colors";
import type { CompanyOption, Tag } from "@/lib/types";

type Props = {
  companyId: number | null;
  isPinned: boolean;
  tagIds: number[];
  companyOptions: CompanyOption[];
  tagOptions: Tag[];
  error?: string;
  onCompanyChange: (companyId: number | null) => void;
  onPinnedChange: (isPinned: boolean) => void;
  onTagsChange: (tagIds: number[]) => void;
};

const chipBoxClass =
  "flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border border-input px-2 py-1.5";

export function EntryCompaniesIssues({
  companyId,
  isPinned,
  tagIds,
  companyOptions,
  tagOptions,
  error,
  onCompanyChange,
  onPinnedChange,
  onTagsChange,
}: Props) {
  const company = companyOptions.find((c) => c.id === companyId);
  const tagName = (id: number) => tagOptions.find((t) => t.id === id)?.name;
  const availableTags = tagOptions.filter((t) => !tagIds.includes(t.id));

  return (
    <Card className="[--card-spacing:--spacing(6)]">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Company and issues</CardTitle>
        <CardDescription>Connect this entry to the profile and issues it belongs to.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="grid gap-2">
          <p className="text-sm font-medium">
            Company<span className="text-destructive">*</span>
          </p>
          <div className={`${chipBoxClass} ${error ? "border-destructive" : ""}`}>
            {company ? (
              <span className="inline-flex h-7 items-center gap-1.5 rounded-md border bg-background px-2 text-xs font-medium">
                <button
                  type="button"
                  aria-label={isPinned ? "Unpin from company profile" : "Pin to company profile"}
                  aria-pressed={isPinned}
                  className={isPinned ? "" : "opacity-30 hover:opacity-60"}
                  onClick={() => onPinnedChange(!isPinned)}
                >
                  <Pin className="size-3.5" />
                </button>
                {company.name}
                <button
                  type="button"
                  aria-label={`Remove ${company.name}`}
                  className="opacity-60 hover:opacity-100"
                  onClick={() => {
                    onCompanyChange(null);
                    onPinnedChange(false);
                  }}
                >
                  <X className="size-3" />
                </button>
              </span>
            ) : (
              <AddMenu
                label="Add company"
                options={companyOptions}
                onSelect={(id) => onCompanyChange(id)}
              />
            )}
          </div>
          <p className={`text-xs ${error ? "text-destructive" : "text-muted-foreground"}`}>
            {error ??
              (company && isPinned
                ? `The pin means this entry is pinned on ${company.name}'s company profile.`
                : "Click the pin to feature this entry on the company's profile.")}
          </p>
        </div>

        <div className="grid gap-2">
          <p className="text-sm font-medium">Issue tags</p>
          <div className={chipBoxClass}>
            {tagIds.map((id) => (
              <span
                key={id}
                className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-xs font-medium ${tagColor(id)}`}
              >
                {tagName(id)}
                <button
                  type="button"
                  aria-label={`Remove ${tagName(id)}`}
                  className="opacity-60 hover:opacity-100"
                  onClick={() => onTagsChange(tagIds.filter((t) => t !== id))}
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
            {availableTags.length > 0 && (
              <AddMenu
                label="Add issue tag"
                options={availableTags}
                onSelect={(id) => onTagsChange([...tagIds, id])}
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function AddMenu({
  label,
  options,
  onSelect,
}: {
  label: string;
  options: { id: number; name: string }[];
  onSelect: (id: number) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label}>
          <Plus />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-auto min-w-72 max-w-md">
        {options.map((o) => (
          <DropdownMenuItem key={o.id} className="whitespace-nowrap" onSelect={() => onSelect(o.id)}>
            {o.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
