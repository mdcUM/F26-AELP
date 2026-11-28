import { Badge } from "@/components/ui/badge";
import type { CompanyOption, EntryInput, Tag } from "@/lib/types";

type Props = {
  entry: EntryInput;
  companyOptions: CompanyOption[];
  tagOptions: Tag[];
};

export function EntryLivePreview({ entry, companyOptions, tagOptions }: Props) {
  const company = companyOptions.find((c) => c.id === entry.company_id);
  const tags = tagOptions.filter((t) => entry.tag_ids.includes(t.id));
  const date = entry.date
    ? new Date(entry.date).toLocaleDateString("en-US", {
        dateStyle: "long",
        timeZone: "UTC",
      })
    : "";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <h2 className="font-medium">Live preview</h2>
        <span className="text-sm text-muted-foreground">Public site</span>
      </div>

      <article className="flex flex-col gap-3 rounded-xl bg-card p-4 text-card-foreground ring-1 ring-foreground/10">
        {date && <p className="text-sm text-muted-foreground">{date}</p>}
        {(company || tags.length > 0) && (
          <div className="flex flex-wrap gap-1.5">
            {company && <Badge variant="outline">{company.name}</Badge>}
            {tags.map((t) => (
              <Badge key={t.id} variant="secondary">
                {t.name}
              </Badge>
            ))}
          </div>
        )}
        <h3 className="text-xl font-bold">{entry.headline || "Headline"}</h3>
        {entry.summary && <p className="text-sm">{entry.summary}</p>}
        {entry.source_link && (
          <a
            href={entry.source_link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium underline-offset-4 hover:underline"
          >
            Read the article ↗
          </a>
        )}
      </article>

      <p className="text-sm text-muted-foreground">
        Preview only. Changes appear publicly after you publish.
      </p>
    </div>
  );
}
