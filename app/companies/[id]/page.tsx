import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleList } from "@/components/article-list";
import { CompanyFacts, eyebrowClass } from "@/components/company/company-facts";
import { CompanyLinks } from "@/components/company/company-links";
import { SiteFooter } from "@/components/page-footer";
import { SiteNav } from "@/components/site_navigation";
import { listPublishedArticles } from "@/lib/articles/queries";
import { readLinks } from "@/lib/companies/links";
import { getCompanyById } from "@/lib/company-utils";
import { getHidden } from "@/lib/settings/queries";
import { tagStyle } from "@/lib/tags/colors";

const headingClass = "font-editorial text-2xl font-bold text-navy dark:text-foreground";

async function CompanyContent({ params }: { params: Promise<{ id: string }> }) {
  const companyId = Number((await params).id);
  if (!Number.isInteger(companyId)) notFound();

  const [company, articles, hidden] = await Promise.all([
    getCompanyById(companyId),
    listPublishedArticles(companyId),
    getHidden(),
  ]);
  if (!company) notFound();

  const name = company.name || "Unnamed company";
  const tags = [...new Map(articles.flatMap((a) => a.tags).map((t) => [t.id, t])).values()].sort(
    (a, b) => a.name.localeCompare(b.name),
  );
  const publications = readLinks(company.publication_links);
  const actions = readLinks(company.action_links);
  // listPublishedArticles returns newest first, with undated articles last.
  const latestArticle = articles[0]?.date ?? null;

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/?tab=companies" className="hover:text-foreground hover:underline">
          Companies
        </Link>{" "}
        / <span className="text-foreground">{name}</span>
      </nav>

      <header className="flex flex-col gap-1">
        <p className={eyebrowClass}>Company</p>
        <h1 className="font-editorial text-5xl font-bold tracking-tight text-navy [overflow-wrap:anywhere] dark:text-foreground">
          {name}
        </h1>
      </header>

      {company.summary?.trim() && (
        <section
          aria-labelledby="summary"
          className="border-l-[5px] border-brand bg-[#F4F2EE] px-6 py-7 sm:px-8 dark:bg-white/5"
        >
          <h2 id="summary" className={eyebrowClass}>
            Company summary
          </h2>
          <p className="mt-3 font-editorial text-lg leading-relaxed whitespace-pre-line text-navy [overflow-wrap:anywhere] sm:text-xl sm:leading-relaxed dark:text-foreground">
            {company.summary.trim()}
          </p>
        </section>
      )}

      <CompanyFacts company={company} latestArticle={latestArticle} />

      {tags.length > 0 && (
        <section aria-labelledby="tags" className="flex flex-col gap-3">
          <h2 id="tags" className={eyebrowClass}>
            Issue tags
          </h2>
          <ul className="flex flex-wrap gap-2.5">
            {tags.map((tag) => (
              <li key={tag.id} style={tagStyle(tag)} className="px-3 py-1.5 text-sm font-semibold">
                {tag.name}
              </li>
            ))}
          </ul>
        </section>
      )}

      {publications.length > 0 && (
        <section className="flex flex-col gap-5 border-t border-border pt-8">
          <h2 className={headingClass}>AELP publications</h2>
          <CompanyLinks links={publications} />
        </section>
      )}

      {actions.length > 0 && (
        <section className="flex flex-col gap-5 border-t border-border pt-8">
          <h2 className={headingClass}>Ways to act</h2>
          <CompanyLinks links={actions} />
        </section>
      )}

      <section className="flex flex-col gap-5 border-t border-border pt-8">
        <h2 className={headingClass}>Articles ({articles.length})</h2>
        {articles.length > 0 ? (
          <ArticleList articles={articles} companyName={name} hidden={hidden} />
        ) : (
          <p className="text-sm text-muted-foreground">No articles yet.</p>
        )}
      </section>
    </>
  );
}

export default function CompanyPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="flex min-h-screen flex-col items-center">
      <SiteNav />
      <div className="flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 pt-8 pb-16">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading...</p>}>
          <CompanyContent params={params} />
        </Suspense>
      </div>
      <SiteFooter />
    </main>
  );
}
