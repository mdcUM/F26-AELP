import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteNav } from "@/components/site_navigation";
import { getArticlesForCompany, getCompanyById } from "@/lib/company-utils";

import { Badge } from "@/components/ui/badge";

function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function CompanyContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  // check that id is number
  if (isNaN(Number(id))) {
    notFound();
  }

  const company = await getCompanyById(id);
  if (!company) notFound();

  const articles = await getArticlesForCompany(company.id);

  const companyTags = [...new Set(articles.flatMap((a) => a.tags))];

  return (
    <>
      <section className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold">{company.name}</h1>
        {company.summary && <p>{company.summary}</p>}
      </section>

      {company.aelp_publications && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">AELP publications</h2>
          <p className="whitespace-pre-line">{company.aelp_publications}</p>
        </section>
      )}

      {company.ways_to_act && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold">Ways to act</h2>
          <p className="whitespace-pre-line">{company.ways_to_act}</p>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Articles ({articles.length})</h2>
        {articles.length === 0 && (
          <p className="text-sm text-muted-foreground">No articles yet.</p>
        )}
        {articles.map((a) => (
          <a
            key={a.id}
            href={a.source_link ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col gap-2 rounded-md border p-4 hover:bg-muted"
          >
            <span className="text-xs text-muted-foreground">{formatDate(a.date)}</span>
            <span className="font-medium">{a.headline}</span>
            {a.summary && <span className="text-sm text-muted-foreground">{a.summary}</span>}
            {companyTags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {companyTags.map((tag) => (
                  <Badge key={tag} variant="outline" className="px-3 py-1 text-xs font-normal">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </a>
        ))}
      </section>
    </>
  );
}

export default function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <SiteNav />
      <div className="w-full max-w-3xl p-5 flex flex-col gap-10">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
          <CompanyContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}