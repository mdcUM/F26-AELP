import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site_navigation";
import { getCompany } from "@/lib/companies/queries";

type Props = { params: Promise<{ id: string }> };

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function tagsOf(a: { article_tags: { tags: any }[] }): string[] {
  return a.article_tags
    .map((at) => (Array.isArray(at.tags) ? at.tags[0] : at.tags)?.name)
    .filter(Boolean);
}

export default function CompanyPage({ params }: Props) {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <SiteNav />
      <Suspense fallback={<p className="p-5 text-sm text-muted-foreground">Loading…</p>}>
        <CompanyProfile params={params} />
      </Suspense>
    </main>
  );
}

async function CompanyProfile({ params }: Props) {
  const { id } = await params;
  const company = await getCompany(id);
  if (!company) notFound();

  const companyArticles = company.articles
    .filter((a) => a.status === "published")
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));

  const companyTags = [...new Set(companyArticles.flatMap(tagsOf))];

  return (
    <div className="w-full max-w-3xl p-5 flex flex-col gap-10">
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold">{company.name}</h1>
        <p>{company.summary}</p>
        <div className="flex flex-wrap gap-2">
          {companyTags.map((tag) => (
            <span key={tag} className="rounded-full border px-3 py-1 text-xs">
              {tag}
            </span>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">
          Articles ({companyArticles.length})
        </h2>
        {companyArticles.length === 0 && (
          <p className="text-sm text-muted-foreground">No articles yet.</p>
        )}
        {companyArticles.map((a) => {
          const tags = tagsOf(a);
          return (
            <a
              key={a.id}
              href={a.source_link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col gap-2 rounded-md border p-4 hover:bg-muted"
            >
              <span className="text-xs text-muted-foreground">
                {formatDate(a.date)}
              </span>
              <span className="font-medium">{a.headline}</span>
              {tags.length > 0 && (
                <span className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs">
                      {tag}
                    </span>
                  ))}
                </span>
              )}
            </a>
          );
        })}
      </section>
    </div>
  );
}