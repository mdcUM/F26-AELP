import { Suspense } from "react";
import { NavLinks } from "./admin-nav";
import { AdminNavLinks } from "./admin-nav-links";

export function AdminSidebar() {
  return (
    <aside className="sticky top-20 h-[calc(100vh-5rem)] w-48 shrink-0 border-r bg-card">
      {/* Show no links until we know which pages this member can open. */}
      <Suspense fallback={<NavLinks pathname="" allowed={[]} />}>
        <AdminNavLinks />
      </Suspense>
    </aside>
  );
}
