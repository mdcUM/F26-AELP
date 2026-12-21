import { ArrowUpRight } from "lucide-react";
import { linkSite, type CompanyLink } from "@/lib/companies/links";

export function CompanyLinks({ links }: { links: CompanyLink[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {links.map((link, i) => (
        <li key={i}>
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 border border-border bg-card px-5 py-4 transition-colors hover:border-navy dark:bg-white/5 dark:hover:border-white/50"
          >
            <span className="min-w-0">
              <span className="block font-bold text-navy [overflow-wrap:anywhere] group-hover:underline dark:text-foreground">
                {link.title}
              </span>
              <span className="block truncate text-xs text-muted-foreground">
                {linkSite(link.url)}
              </span>
            </span>
            <ArrowUpRight aria-hidden className="size-5 shrink-0 text-brand" />
          </a>
        </li>
      ))}
    </ul>
  );
}
