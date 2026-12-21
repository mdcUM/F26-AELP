import Link from "next/link";
import type { CompanyCardData } from "@/lib/mock-data";
import { tagStyle } from "@/lib/tags/colors";
import type { HybridSearchResult } from "@/lib/use-hybrid-search";

export function CompanyCard({
  c,
  onTagClick,
  searchMatch,
}: {
  c: CompanyCardData;
  onTagClick?: (tag: string) => void;
  searchMatch?: Pick<HybridSearchResult, "title" | "snippet">;
}) {
  return (
    <div className="group relative flex min-h-[250px] flex-col border border-border bg-card p-5 transition-colors focus-within:border-navy hover:border-navy dark:bg-white/5 dark:focus-within:border-white/50 dark:hover:border-white/50">
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-black uppercase tracking-tight text-navy dark:text-white">
          {/* The link covers the whole card; the tags sit above it. */}
          <Link href={`/companies/${c.slug}`} className="outline-none after:absolute after:inset-0">
            {searchMatch?.title ?? c.name}
          </Link>
        </h3>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {c.tags.map((t) => (
          <button
            key={t.id}
            style={tagStyle(t)}
            disabled={!onTagClick}
            onClick={() => onTagClick?.(t.name)}
            className="relative z-10 inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-medium enabled:hover:opacity-80 disabled:pointer-events-none"
          >
            {t.name}
          </button>
        ))}
      </div>

      <p className="mt-4 border-t border-border pt-4 text-base leading-snug text-foreground">
        {searchMatch ? searchMatch.snippet : `Latest: ${c.latest}`}
      </p>

      <span
        aria-hidden
        className="mt-auto pt-6 text-xs font-bold text-brand group-hover:underline"
      >
        View profile →
      </span>
    </div>
  );
}
