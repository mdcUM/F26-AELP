import { Hero } from "@/components/hero";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { ConnectSupabaseSteps } from "@/components/tutorial/connect-supabase-steps";
import { SignUpUserSteps } from "@/components/tutorial/sign-up-user-steps";
import { hasEnvVars } from "@/lib/utils";
import { SiteNav } from "@/components/site_navigation";
import { PageHeader } from "@/components/page-header";

import { listPublishedArticles } from "@/lib/articles/queries";
import { CompanyCard } from "@/components/company-card";
//import { CompanyFilter } from "@/components/company-filter";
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

export default function Home() {

  return (
    <main className="min-h-screen flex flex-col items-center">
      <PageHeader />

      <div className="w-full max-w-5xl px-6 pb-16">
        <Suspense fallback={<p className="mt-8 text-center text-sm text-muted-foreground">Loading…</p>}>
          <HomeTabs />
        </Suspense>
      </div>

      <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-xs gap-8 py-16">
        <p>
          Powered by{" "}
          <a
            href="https://supabase.com/?utm_source=create-next-app&utm_medium=template&utm_term=nextjs"
            target="_blank"
            className="font-bold hover:underline"
            rel="noreferrer"
          >
            Supabase
          </a>
        </p>
        <ThemeSwitcher />
      </footer>
    </main>
  );
}

async function HomeTabs() {
  const [articles, companies] = await Promise.all([
    listPublishedArticles(),
    getCompanyCards(),
  ]);

  return (
    <Tabs defaultValue="articles" className="flex w-full flex-col gap-6">
      <TabsList variant="line" className="mt-8 self-center">
        <TabsTrigger value="articles">
          Articles <span>{articles.length}</span>
        </TabsTrigger>
        <TabsTrigger value="companies">
          Companies <span>{companies.length}</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="articles">
        <ArticleList articles={articles} />
      </TabsContent>

      <TabsContent value="companies">
        <CompanyTab companies={companies} />
      </TabsContent>
    </Tabs>
  );
}