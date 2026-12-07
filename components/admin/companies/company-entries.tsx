"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowRight, Pin, PinOff } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/admin/entries/status-badge";
import { CompanySection } from "@/components/admin/companies/company-section";
import { setEntryPinned } from "@/app/admin/companies/actions";
import type { CompanyEntry } from "@/lib/companies/profile";

const PREVIEW_COUNT = 5;

function formatDate(iso: string | null) {
  if (!iso) return "No date";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function CompanyEntries({
  companyId,
  name,
  entries,
}: {
  /** Null while adding a new company, before it has an id. */
  companyId: number | null;
  name: string;
  entries: CompanyEntry[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [showAll, setShowAll] = useState(false);
  const [pinned, setPinned] = useState(
    () => new Set(entries.filter((e) => e.isPinned).map((e) => e.id)),
  );
  const visible = showAll ? entries : entries.slice(0, PREVIEW_COUNT);

  async function togglePin(id: number) {
    const next = !pinned.has(id);
    const apply = (on: boolean) =>
      setPinned((prev) => {
        const copy = new Set(prev);
        if (on) copy.add(id);
        else copy.delete(id);
        return copy;
      });

    apply(next);
    const result = await setEntryPinned(id, next);
    if (!result.ok) {
      apply(!next);
      if (result.sessionExpired) {
        router.push(`/auth/login?next=${encodeURIComponent(pathname)}`);
        return;
      }
      toast.error(result.message);
    }
  }

  return (
    <CompanySection
      id="entries"
      title="Entries"
      description={
        companyId === null
          ? "News stories, cases, and reports about this company. Pin an entry to feature it."
          : `All ${entries.length} ${name || "company"} ${entries.length === 1 ? "entry" : "entries"}. Pin an entry to feature it.`
      }
    >
      {companyId === null ? (
        <p className="text-sm text-muted-foreground">
          Entries linked to this company show up here. Add the company first, then pick it as the
          company on an entry.
        </p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No entries yet.{" "}
          <Link href="/admin/entries/new" className="text-[#B92E36] hover:underline">
            Add one
          </Link>
          .
        </p>
      ) : (
        <>
          <div className="flex items-center justify-between border-b pb-2 text-xs text-muted-foreground">
            <span>
              Showing {visible.length} of {entries.length}
            </span>
            <span>Pin</span>
          </div>
          <ul>
            {visible.map((entry) => {
              const isPinned = pinned.has(entry.id);
              return (
                <li key={entry.id} className="flex items-center gap-4 border-b py-3.5 last:border-0">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {formatDate(entry.date)}
                      <StatusBadge status={entry.status} />
                    </span>
                    <Link
                      href={`/admin/entries/${entry.id}`}
                      className="truncate text-sm font-medium hover:underline"
                    >
                      {entry.headline}
                    </Link>
                  </div>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    aria-pressed={isPinned}
                    aria-label={isPinned ? `Unpin ${entry.headline}` : `Pin ${entry.headline}`}
                    title={isPinned ? "Unpin" : "Pin"}
                    onClick={() => togglePin(entry.id)}
                    className={
                      isPinned
                        ? "border-red-200 bg-red-50 text-[#B92E36] hover:bg-red-100 hover:text-[#A8262E]"
                        : "text-muted-foreground"
                    }
                  >
                    {isPinned ? <Pin /> : <PinOff />}
                  </Button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-center gap-6 text-sm">
            {entries.length > PREVIEW_COUNT && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="font-medium text-[#B92E36] hover:underline"
              >
                {showAll ? "Show fewer" : `Show all ${entries.length} entries`}
              </button>
            )}
            <Link
              href={`/admin/entries?company=${companyId}`}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              Open in Entries <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </>
      )}
    </CompanySection>
  );
}
