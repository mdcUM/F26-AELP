import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { UserMenu } from "@/components/admin/user-menu";
import { EnvVarWarning } from "@/components/env-var-warning";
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
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 bg-card px-6">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="American Economic Liberties Project public site">
            <Image src="/aelp-logo.png" alt="" width={46} height={40} priority />
          </Link>
          <span className="border-l pl-3 text-sm font-semibold">Admin</span>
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
