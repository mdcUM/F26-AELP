import { Hero } from "@/components/hero";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ConnectSupabaseSteps } from "@/components/tutorial/connect-supabase-steps";
import { SignUpUserSteps } from "@/components/tutorial/sign-up-user-steps";
import { hasEnvVars } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";

import { listPublishedArticles } from "@/lib/articles/queries";

import { CompanyCard } from "@/components/company-card";
//import { companyCards } from "@/lib/mock-data";

import { Suspense } from "react";
import { CompanyTab } from "@/components/company-tab";
import { getCompanyCards } from "@/lib/companies/queries";

// shadcn imports
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArticleList } from "@/components/article-list";

import Link from "next/link";
import { SiteFooter } from "@/components/page-footer";
import { getHidden } from "@/lib/settings/queries";


type Props = { searchParams: Promise<{ tab?: string }> };

export default function Home({ searchParams }: Props) {

  return (
    <main className="min-h-screen flex flex-col items-center">
      <PageHeader />

      <div className="w-full max-w-5xl px-6 pb-8">
        <Suspense fallback={<p className="mt-8 text-center text-sm text-muted-foreground">Loading…</p>}>
          <HomeTabs searchParams={searchParams} />
        </Suspense>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-2 bg-[#F4F2EE] px-5 py-4 dark:bg-white/5">
          <span className="text-sm text-muted-foreground">
            Seen something that should be here?
          </span>
          <Link
            href="/submit"
            className="text-[10px] font-medium uppercase tracking-[0.14em] text-brand hover:underline"
          >
            Report a potential monopoly →
          </Link>
        </div>
      </div>

      <SiteFooter />
    </main>
  );
}

async function HomeTabs({ searchParams }: Props) {
  const [{ tab }, articles, companies, hidden] = await Promise.all([
    searchParams,
    listPublishedArticles(),
    getCompanyCards(),
    getHidden(),
  ]);

  return (
    <Tabs defaultValue={tab === "companies" ? "companies" : "articles"} className="flex w-full flex-col gap-6">
      <TabsList variant="line" className="mt-8 self-center">
        <TabsTrigger value="articles">
          Articles
        </TabsTrigger>
        <TabsTrigger value="companies">
          Companies
        </TabsTrigger>
      </TabsList>

      <TabsContent value="articles">
        <ArticleList articles={articles} hidden={hidden} hybridSearch />
      </TabsContent>

      <TabsContent value="companies">
        <CompanyTab companies={companies} hidden={hidden} />
      </TabsContent>
    </Tabs>
  );
}