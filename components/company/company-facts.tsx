import type { PublicCompany } from "@/lib/company-utils";

export const eyebrowClass =
  "text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Facts without a value are left out, so a half-finished profile has no blank labels. */
export function CompanyFacts({
  company,
  latestArticle,
}: {
  company: PublicCompany;
  latestArticle: string | null;
}) {
  // A new article counts as an update too, not just edits to the profile text.
  const lastUpdate = [company.updated_at, latestArticle]
    .flatMap((date) => (date ? [date.slice(0, 10)] : []))
    .sort()
    .at(-1);

  const facts = [
    { label: "Industry", value: company.industry },
    { label: "Headquarters", value: company.headquarters },
    { label: "Key concerns", value: company.key_concerns },
    { label: "Founded", value: company.founded_year },
    { label: "Antitrust status", value: company.antitrust_status },
    { label: "Last update", value: lastUpdate && formatDate(lastUpdate) },
  ].filter((fact) => fact.value);

  if (facts.length === 0) return null;

  return (
    <dl className="grid gap-x-10 gap-y-7 border-y border-border py-8 sm:grid-cols-2 lg:grid-cols-3">
      {facts.map((fact) => (
        <div key={fact.label} className="flex flex-col gap-1">
          <dt className={eyebrowClass}>{fact.label}</dt>
          <dd className="leading-snug [overflow-wrap:anywhere]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
