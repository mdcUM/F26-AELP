import { RelatedLinks } from "@/components/related-links";
import { readLinks } from "@/lib/companies/links";
import { tagStyle } from "@/lib/tags/colors";
import type { CompanyOption, EntryInput, Tag } from "@/lib/types";
import { isValidUrl } from "@/lib/utils";

type Props = {
  entry: EntryInput;
  companyOptions: CompanyOption[];
  tagOptions: Tag[];
};

function siteName(link: string) {
  if (!isValidUrl(link)) return "";
  return new URL(link).hostname.replace(/^www\./, "");
}

export function EntryLivePreview({ entry, companyOptions, tagOptions }: Props) {
  const company = companyOptions.find((c) => c.id === entry.company_id);
  const tags = tagOptions.filter((t) => entry.tag_ids.includes(t.id));
  const site = siteName(entry.source_link);
  const date = entry.date
    ? new Date(`${entry.date}T00:00:00Z`).toLocaleDateString("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      })
    : "";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between">
        <h2 className="text-sm font-medium">Live preview</h2>
        <span className="text-xs text-muted-foreground">Public site</span>
      </div>

      <article className="flex min-w-0 flex-col gap-3 bg-card p-5 text-card-foreground ring-1 ring-foreground/10 [overflow-wrap:anywhere]">
        {date && <p className="text-xs text-muted-foreground">{date}</p>}
        {(company || tags.length > 0) && (
          <div className="flex flex-wrap gap-1.5">
            {company && (
              <span className="border px-2 py-1 text-xs font-medium">{company.name}</span>
            )}
            {tags.map((t) => (
              <span key={t.id} style={tagStyle(t)} className="px-2 py-1 text-xs font-medium">
                {t.name}
              </span>
            ))}
          </div>
        )}
        <h3 className="text-2xl leading-tight font-bold">{entry.headline || "Headline"}</h3>
        {entry.summary && <p className="text-sm leading-relaxed">{entry.summary}</p>}
        {site && (
          <a
            href={entry.source_link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold tracking-wide text-[#B92E36] uppercase hover:underline"
          >
            Reported by {site} ↗
          </a>
        )}
        <RelatedLinks links={readLinks(entry.related_links)} />
      </article>

      <p className="text-sm text-muted-foreground">
        Preview only. Changes appear publicly after you publish.
      </p>
    </div>
  );
}
