import { ActiveNavLinks } from "@/components/admin/admin-nav";
import { getAccess } from "@/lib/admin/access";
import { PERMISSION_GROUPS, viewPermission } from "@/lib/admin/permissions";

/** Sidebar links, limited to the pages the signed-in member is allowed to view. */
export async function AdminNavLinks() {
  const access = await getAccess();
  if (!access) return null;

  const allowed = PERMISSION_GROUPS.filter((group) => access.can(viewPermission(group.page))).map(
    (group) => group.href,
  );
  return <ActiveNavLinks allowed={allowed} />;
}
