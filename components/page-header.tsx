import Link from "next/link";
import { articleSettings } from "@/lib/mock-data";
import { SiteLogo } from "./site-logo";

export function PageHeader() {
  return (
    <header className="w-full">
      {/* logo bar */}
      <div className="w-full border-b border-border">
        <div className="mx-auto w-full max-w-6xl px-6 py-4">
          <SiteLogo/>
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
