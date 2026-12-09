import type { CompanyLink } from "@/lib/companies/links";

/** The other articles and documents an entry cites, after its main source. */
export function RelatedLinks({ links }: { links: CompanyLink[] }) {
  if (links.length === 0) return null;
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
      <span>Also cited:</span>
      {links.map((link, i) => (
        <a
          key={i}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          {link.title}
        </a>
      ))}
    </p>
  );
}
