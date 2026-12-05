"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Inbox, Pencil } from "lucide-react";

const NAV = [
  { href: "/admin/review", label: "Review queue", icon: Inbox },
  { href: "/admin/entries", label: "Entries", icon: Pencil },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
];

export function NavLinks({ pathname }: { pathname: string }) {
  return (
    <nav className="flex flex-col gap-1 p-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active ? "bg-red-50 text-[#c41f2c]" : "text-foreground hover:bg-muted"
            }`}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}
