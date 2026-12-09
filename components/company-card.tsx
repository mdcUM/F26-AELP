import { tagStyles, type CompanyCardData } from "@/lib/mock-data";

export function CompanyCard({
  c,
  onTagClick,
}: {
  c: CompanyCardData;
  onTagClick?: (tag: string) => void;
}) {
  return (
    <div className="flex min-h-[250px] flex-col border border-border bg-card p-5 dark:bg-white/5">
      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl font-black uppercase tracking-tight text-navy dark:text-white">
          {c.name}
        </h3>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {c.tags.map((t) => (
          <button
            key={t}
            onClick={() => onTagClick?.(t)}
            className="inline-flex items-center gap-1.5 bg-gray-100 px-2 py-0.5 text-[9px] font-medium text-gray-800 hover:bg-gray-300 dark:bg-white/15 dark:text-white"
          >
            {t}
          </button>
        ))}
      </div>

      <p className="mt-4 border-t border-border pt-4 text-xs text-foreground">
        Latest: {c.latest}
      </p>

      <a
        href={`/companies/${c.slug}`}
        className="mt-auto pt-6 text-xs font-bold text-brand hover:underline"
      >
        View profile →
      </a>
    </div>
  );
}
