import Link from "next/link";
import { articleSettings } from "@/lib/mock-data";
import { SiteLogo } from "./site-logo";

export function PageHeader() {
  return (
    <header className="w-full">
      {/* logo bar */}
      <div className="w-full border-b border-border">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
          <SiteLogo/>
          <Link
            href="/submit"
            className="border border-navy px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-navy transition-colors hover:bg-navy hover:text-white dark:border-white/40 dark:text-white"
          >
            Report a monopoly
          </Link>
        </div>
      </div>

      {/* title block */}
      <div className="mx-auto max-w-[620px] px-6 pb-2 pt-12 text-center">
        <h1 className="mb-4 font-display text-[clamp(34px,7vw,46px)] font-black uppercase leading-[1.05] tracking-tight text-navy text-balance dark:text-foreground">
          {articleSettings.pageTitle}
        </h1>
        <p className="mx-auto max-w-[560px] font-serif text-[clamp(15px,2.4vw,18px)] italic leading-normal text-muted-foreground text-balance">
          {articleSettings.subtitle}
        </p>
      </div>
    </header>
  );
}
