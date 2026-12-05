import { Suspense } from "react";
import { ActiveNavLinks, NavLinks } from "./admin-nav";

export function AdminSidebar() {
  return (
    <aside className="sticky top-16 h-[calc(100vh-4rem)] w-56 shrink-0 border-r bg-card">
      <Suspense fallback={<NavLinks pathname="" />}>
        <ActiveNavLinks />
      </Suspense>
    </aside>
  );
}
