"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PERMISSION_GROUPS } from "@/lib/admin/permissions";

const FILTER_KEYS = ["q", "role", "status", "access"];
const ALL = "all";
const contentClass = "rounded-none [&_*]:rounded-none w-(--radix-select-trigger-width) min-w-0";

export function MembersFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const hasFilters = FILTER_KEYS.some((key) => params.get(key));

  function update(changes: Record<string, string | undefined>) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update({ q: q.trim() }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  function select(key: string, value: string) {
    update({ [key]: value === ALL ? undefined : value });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-60 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or email..."
          aria-label="Search members"
          className="h-10 bg-card pl-9"
        />
      </div>

      <Select value={params.get("role") ?? ALL} onValueChange={(v) => select("role", v)}>
        <SelectTrigger aria-label="Role" className="h-10! w-32 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className={contentClass}>
          <SelectItem value={ALL}>All roles</SelectItem>
          <SelectItem value="owner">Owner</SelectItem>
          <SelectItem value="editor">Editor</SelectItem>
        </SelectContent>
      </Select>

      <Select value={params.get("status") ?? ALL} onValueChange={(v) => select("status", v)}>
        <SelectTrigger aria-label="Status" className="h-10! w-40 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className={contentClass}>
          <SelectItem value={ALL}>Any status</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="pending">Invite pending</SelectItem>
        </SelectContent>
      </Select>

      <Select value={params.get("access") ?? ALL} onValueChange={(v) => select("access", v)}>
        <SelectTrigger aria-label="Page access" className="h-10! w-52 bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" className={contentClass}>
          <SelectItem value={ALL}>Any page access</SelectItem>
          {PERMISSION_GROUPS.map((group) => (
            <SelectItem key={group.page} value={group.page}>
              Can open {group.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button
          variant="ghost"
          className="h-10 text-muted-foreground"
          onClick={() => {
            setQ("");
            update(Object.fromEntries(FILTER_KEYS.map((key) => [key, undefined])));
          }}
        >
          <X />
          Clear filters
        </Button>
      )}
    </div>
  );
}
