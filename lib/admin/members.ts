import { createAdminClient } from "@/lib/supabase/admin";
import {
  readAccess,
  viewPermission,
  type Page,
  type Permission,
  type Role,
} from "@/lib/admin/permissions";

export const MEMBERS_PAGE_SIZE = 20;

export type Member = {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  role: Role;
  permissions: Permission[];
  lastSignIn: string | null;
  pending: boolean;
};

export type MemberSortColumn = "name" | "role" | "signin";
export type SortDir = "asc" | "desc";
export type MemberSort = { column: MemberSortColumn; dir: SortDir };

const SORT_COLUMNS: MemberSortColumn[] = ["name", "role", "signin"];
export const DEFAULT_MEMBER_SORTS: MemberSort[] = [
  { column: "role", dir: "asc" },
  { column: "name", dir: "asc" },
];

export function parseMemberSorts(param?: string): MemberSort[] {
  const sorts: MemberSort[] = [];
  for (const part of param?.split(",") ?? []) {
    const [column, dir] = part.split(":");
    if (
      SORT_COLUMNS.includes(column as MemberSortColumn) &&
      (dir === "asc" || dir === "desc") &&
      !sorts.some((s) => s.column === column)
    ) {
      sorts.push({ column: column as MemberSortColumn, dir });
    }
  }
  return sorts.length > 0 ? sorts : DEFAULT_MEMBER_SORTS;
}

export function formatMemberSorts(sorts: MemberSort[]) {
  return sorts.map((s) => `${s.column}:${s.dir}`).join(",");
}

export type MemberFilters = {
  q?: string;
  role?: Role;
  status?: "active" | "pending";
  access?: Page;
};

function compare(a: Member, b: Member, column: MemberSortColumn) {
  if (column === "role") return Number(b.role === "owner") - Number(a.role === "owner");
  if (column === "signin") return (a.lastSignIn ?? "").localeCompare(b.lastSignIn ?? "");
  return (a.name ?? a.email).localeCompare(b.name ?? b.email, undefined, { sensitivity: "base" });
}

export async function listMembers({
  filters,
  page,
  sorts,
}: {
  filters: MemberFilters;
  page: number;
  sorts: MemberSort[];
}): Promise<{ rows: Member[]; total: number }> {
  const { data, error } = await createAdminClient().auth.admin.listUsers({ perPage: 1000 });
  if (error) throw error;

  const search = filters.q?.trim().toLowerCase();
  const rows = data.users
    .map((user): Member => {
      const { role, permissions } = readAccess(user.app_metadata);
      return {
        id: user.id,
        email: user.email ?? "",
        name: (user.user_metadata?.full_name as string | undefined)?.trim() || null,
        avatarUrl: (user.user_metadata?.avatar_url as string | undefined) || null,
        role,
        permissions,
        lastSignIn: user.last_sign_in_at ?? null,
        pending: user.app_metadata?.setup === "pending",
      };
    })
    .filter(
      (m) =>
        (!search || m.email.toLowerCase().includes(search) || m.name?.toLowerCase().includes(search)) &&
        (!filters.role || m.role === filters.role) &&
        (filters.status !== "active" || !m.pending) &&
        (filters.status !== "pending" || m.pending) &&
        (!filters.access || m.permissions.includes(viewPermission(filters.access))),
    )
    .sort((a, b) => {
      for (const sort of sorts) {
        const result = compare(a, b, sort.column);
        if (result !== 0) return sort.dir === "asc" ? result : -result;
      }
      return a.email.localeCompare(b.email);
    });

  const from = (page - 1) * MEMBERS_PAGE_SIZE;
  return { total: rows.length, rows: rows.slice(from, from + MEMBERS_PAGE_SIZE) };
}
