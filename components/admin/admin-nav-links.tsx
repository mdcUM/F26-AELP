import { AdminNav } from "@/components/admin/admin-nav";
import { getAccess } from "@/lib/admin/access";
import { PERMISSION_GROUPS, viewPermission } from "@/lib/admin/permissions";

export async function AdminNavLinks() {
  const access = await getAccess();
  if (!access) return null;

  const allowed = PERMISSION_GROUPS.filter((group) => access.can(viewPermission(group.page))).map(
    (group) => group.href,
  );
  return <AdminNav allowed={allowed} />;
}
