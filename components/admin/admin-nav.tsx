"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, ClipboardList, Inbox, Pencil, Settings, Tag, Users } from "lucide-react";

const NAV = [
  { href: "/admin/review", label: "Review queue", icon: Inbox },
  { href: "/admin/entries", label: "Entries", icon: Pencil },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/tags", label: "Tags", icon: Tag },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/settings/submission-form", label: "Submission form", icon: ClipboardList },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/** `allowed` limits the list to pages this person can open; leave it out to show every page. */
export function NavLinks({ pathname, allowed }: { pathname: string; allowed?: string[] }) {
  return (
    <nav className="flex flex-col py-2">
      {NAV.filter(({ href }) => !allowed || allowed.some((root) => href === root || href.startsWith(`${root}/`))).map(
        ({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin/settings" && pathname.startsWith(`${href}/`));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 border-l-[3px] px-5 py-2.5 text-sm transition-colors ${
                active
                  ? "border-[#B92E36] bg-muted font-medium text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              }`}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          );
        },
      )}
    </nav>
  );
}

export function ActiveNavLinks({ allowed }: { allowed?: string[] }) {
  return <NavLinks pathname={usePathname()} allowed={allowed} />;
}
