import Link from "next/link";
import { hasEnvVars } from "@/lib/utils";
import { Suspense } from "react";
import { DeployButton } from "@/components/deploy-button";
import { EnvVarWarning } from "@/components/env-var-warning";
import { AuthButton } from "@/components/auth-button";
import { Toaster } from "@/components/ui/sonner";
import { SiteLogo } from "@/components/site-logo";
import { AdminNavLinks } from "@/components/admin/admin-nav-links";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">


      <nav className="w-full border-b border-b-foreground/10 h-20">
        <div className="w-full h-full flex justify-between items-center px-4 text-sm">
          <div className="flex items-center gap-3">
            <SiteLogo small />
            <span className="text-[14px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
              Admin tools
            </span>
          </div>
          {!hasEnvVars ? (
            <EnvVarWarning />
          ) : (
            <Suspense>
              <AuthButton />
            </Suspense>
          )}
        </div>
      </nav>
        
      <div className="flex flex-1">
        <aside className="w-40 border-r">
          <aside className="w-40 border-r">
            <Suspense>
              <AdminNavLinks />
            </Suspense>
          </aside>
        </aside>
        <main className="min-w-0 flex-1 p-8">{children}</main>
        <Toaster />
      </div>
    </div>
  );
}