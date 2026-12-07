import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { UserMenu } from "@/components/admin/user-menu";
import { EnvVarWarning } from "@/components/env-var-warning";
import { SiteLogo } from "@/components/site-logo";
import { Toaster } from "@/components/ui/sonner";
import { displayName, getAdminUser } from "@/lib/admin/current-user";
import { hasEnvVars } from "@/lib/utils";

async function AdminUserMenu() {
  const user = await getAdminUser();
  if (!user) return null;
  return <UserMenu name={displayName(user)} email={user.email} avatarUrl={user.avatarUrl} />;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-muted/40">
      <header className="sticky top-0 z-30 flex h-20 items-center justify-between gap-4 bg-card px-4">
        <div className="flex items-center gap-3">
          <SiteLogo small />
          <span className="text-[14px] font-medium tracking-[0.12em] text-muted-foreground uppercase">
            Admin tools
          </span>
        </div>

        {!hasEnvVars ? (
          <EnvVarWarning />
        ) : (
          <Suspense fallback={<div className="size-8 rounded-full bg-muted" />}>
            <AdminUserMenu />
          </Suspense>
        )}
      </header>

      <div className="flex">
        <AdminSidebar />
        <main className="min-w-0 flex-1 p-8">{children}</main>
      </div>
      <Toaster />
    </div>
  );
}
