import Link from "next/link";
import { SiteLogo } from "@/components/site-logo";

export function SiteNav() {
  return (
    <nav aria-label="Main" className="w-full border-b border-border">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <SiteLogo />
        <Link
          href="/submit"
          className="border border-navy px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-navy transition-colors hover:bg-navy hover:text-white dark:border-white/40 dark:text-white"
        >
          Report a monopoly
        </Link>
      </div>
    </nav>
  );
}
