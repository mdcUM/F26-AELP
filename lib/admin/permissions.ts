export type Role = "owner" | "editor";

export const PERMISSION_GROUPS = [
  {
    page: "review",
    label: "Review queue",
    href: "/admin/review",
    permissions: [
      { key: "review.view", label: "View submissions" },
      { key: "review.manage", label: "Move, delete, and add notes" },
    ],
  },
  {
    page: "entries",
    label: "Entries",
    href: "/admin/entries",
    permissions: [
      { key: "entries.view", label: "View entries" },
      { key: "entries.create", label: "Create entries" },
      { key: "entries.edit", label: "Edit and publish entries" },
    ],
  },
  {
    page: "companies",
    label: "Companies",
    href: "/admin/companies",
    permissions: [
      { key: "companies.view", label: "View companies" },
      { key: "companies.create", label: "Add companies" },
      { key: "companies.edit", label: "Edit companies" },
      { key: "companies.delete", label: "Delete companies" },
    ],
  },
  {
    page: "tags",
    label: "Tags",
    href: "/admin/tags",
    permissions: [
      { key: "tags.view", label: "View tags" },
      { key: "tags.manage", label: "Add, rename, and delete tags" },
    ],
  },
  {
    page: "members",
    label: "Members",
    href: "/admin/members",
    permissions: [
      { key: "members.view", label: "View members" },
      { key: "members.manage", label: "Invite, change access, and remove members" },
    ],
  },
  {
    page: "questionnaire",
    label: "Questionnaire",
    href: "/admin/questionnaire",
    permissions: [
      { key: "questionnaire.view", label: "View the questionnaire" },
      { key: "questionnaire.manage", label: "Change the public report form" },
    ],
  },
  {
    page: "settings",
    label: "Settings",
    href: "/admin/settings",
    permissions: [
      { key: "settings.view", label: "View settings" },
      { key: "settings.manage", label: "Change what the public site shows" },
    ],
  },
] as const;

export type Page = (typeof PERMISSION_GROUPS)[number]["page"];
export type Permission = (typeof PERMISSION_GROUPS)[number]["permissions"][number]["key"];

export const ALL_PERMISSIONS = PERMISSION_GROUPS.flatMap((g) =>
  g.permissions.map((p) => p.key),
) as Permission[];

/** Only owners get these unless an owner turns them on for someone. */
const OWNER_PAGES = ["members", "questionnaire", "settings"];

export const DEFAULT_PERMISSIONS = ALL_PERMISSIONS.filter(
  (p) => !OWNER_PAGES.includes(p.split(".")[0]),
);

export function viewPermission(page: Page) {
  return `${page}.view` as Permission;
}

export function pageOf(permission: Permission) {
  return permission.split(".")[0] as Page;
}

export function cleanPermissions(value: unknown): Permission[] {
  if (!Array.isArray(value)) return [];
  const set = new Set(value.filter((p): p is Permission => ALL_PERMISSIONS.includes(p)));
  for (const p of [...set]) set.add(viewPermission(pageOf(p)));
  return ALL_PERMISSIONS.filter((p) => set.has(p));
}

export function readAccess(appMetadata: Record<string, unknown> | undefined) {
  const role: Role = appMetadata?.role === "owner" ? "owner" : "editor";
  const stored = appMetadata?.permissions;
  const permissions =
    role === "owner"
      ? ALL_PERMISSIONS
      : Array.isArray(stored)
        ? cleanPermissions(stored)
        : DEFAULT_PERMISSIONS;
  return { role, permissions };
}

export function routePermission(pathname: string): Permission | null {
  if (pathname.startsWith("/admin/entries/new")) return "entries.create";
  if (pathname.startsWith("/admin/companies/new")) return "companies.create";
  for (const group of PERMISSION_GROUPS) {
    if (pathname.startsWith(group.href)) return viewPermission(group.page);
  }
  return null;
}
