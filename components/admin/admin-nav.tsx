"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/review", label: "Submissions" },
  { href: "/admin/entries", label: "Entries" },
  { href: "/admin/companies", label: "Companies" },
  { href: "/admin/tags", label: "Tags" },
  { href: "/admin/members", label: "Members" },
];

export function AdminNav({ allowed }: { allowed?: string[] }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col">
      {links.filter((l) => !allowed || allowed.includes(l.href)).map((l) => {
        const active = pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`border-l-[3px] px-5 py-2.5 text-sm ${
                active
                    ? "border-[#B92E36] bg-muted font-medium text-foreground"
                    : "border-transparent text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}