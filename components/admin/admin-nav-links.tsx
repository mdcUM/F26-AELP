import Link from "next/link";
import { getAccess } from "@/lib/admin/access";
import { PERMISSION_GROUPS, viewPermission } from "@/lib/admin/permissions";

export async function AdminNavLinks() {
  const access = await getAccess();
  if (!access) return null;

  return (
    <>
      {PERMISSION_GROUPS.filter((group) => access.can(viewPermission(group.page))).map((group) => (
        <Link key={group.page} href={group.href}>
          {group.label}
        </Link>
      ))}
    </>
  );
}
