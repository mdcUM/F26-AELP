"use client";

import { Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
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

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30";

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
  const tagName = (id: number) => tagOptions.find((t) => t.id === id)?.name;
  const availableTags = tagOptions.filter((t) => !tagIds.includes(t.id));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Company and issues</CardTitle>
        <CardDescription>Connect this entry to the profile and issues it belongs to.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid gap-2">
          <Label htmlFor="company_id">Company *</Label>
          <select
            id="company_id"
            aria-invalid={!!error}
            className={selectClass}
            value={companyId ?? ""}
            onChange={(e) => onCompanyChange(e.target.value ? Number(e.target.value) : null)}
          >
            <option value="">Choose a company…</option>
            {companyOptions.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex items-center gap-2">
            <Checkbox
              id="is_pinned"
              checked={isPinned}
              onCheckedChange={(checked) => onPinnedChange(checked === true)}
            />
            <Label htmlFor="is_pinned" className="font-normal">
              Pin to the company&apos;s profile
            </Label>
          </div>
        </div>

        <div className="grid gap-2">
          <Label>Issue tags</Label>
          <div className="flex min-h-8 flex-wrap items-center gap-1.5">
            {tagIds.map((id) => (
              <Badge key={id} variant="secondary">
                {tagName(id)}
                <button
                  type="button"
                  aria-label={`Remove ${tagName(id)}`}
                  onClick={() => onTagsChange(tagIds.filter((t) => t !== id))}
                >
                  <X />
                </button>
              </Badge>
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="outline" size="sm" disabled={availableTags.length === 0}>
                  <Plus />
                  Add tag
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56">
                {availableTags.map((t) => (
                  <DropdownMenuItem key={t.id} onSelect={() => onTagsChange([...tagIds, t.id])}>
                    {t.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
