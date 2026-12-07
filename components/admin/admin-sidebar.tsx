import { Suspense } from "react";
import { ActiveNavLinks, NavLinks } from "./admin-nav";

export function AdminSidebar() {
  return (
    <aside className="sticky top-20 h-[calc(100vh-5rem)] w-48 shrink-0 border-r bg-card">
      <Suspense fallback={<NavLinks pathname="" />}>
        <ActiveNavLinks />
      </Suspense>
    </aside>
  );
}
