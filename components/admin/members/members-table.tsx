import Link from "next/link";
import { MemberRow } from "@/components/admin/members/member-row";
import { membersHref, type MembersParams } from "@/components/admin/members/members-href";
import {
  formatMemberSorts,
  type Member,
  type MemberSort,
  type MemberSortColumn,
  type SortDir,
} from "@/lib/admin/members";

type Props = {
  members: Member[];
  filtered: boolean;
  sorts: MemberSort[];
  params: MembersParams;
  viewerId: string;
  canManage: boolean;
  canTransfer: boolean;
};

export function MembersTable({ members, filtered, sorts, params, viewerId, canManage, canTransfer }: Props) {
  if (members.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="font-medium">{filtered ? "No members match these filters" : "No members yet"}</p>
        {filtered && (
          <p className="text-sm text-muted-foreground">
            Try different filters, or{" "}
            <Link href="/admin/members" className="underline underline-offset-4">
              clear them
            </Link>
            .
          </p>
        )}
      </div>
    );
  }

  const header = { sorts, params };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b bg-muted/40 text-[11px] tracking-[0.12em] text-muted-foreground uppercase">
          <tr>
            <SortHeader {...header} column="name" label="Member" />
            <SortHeader {...header} column="role" label="Role" />
            <th className="px-4 py-3 font-medium">Access</th>
            <SortHeader {...header} column="signin" label="Last sign-in" />
            <th className="px-4 py-3">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {members.map((member) => (
            <MemberRow
              key={`${member.id}-${member.role}-${member.permissions.join()}`}
              member={member}
              isYou={member.id === viewerId}
              canManage={canManage}
              canTransfer={canTransfer}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function nextSorts(sorts: MemberSort[], column: MemberSortColumn, explicit: boolean) {
  const defaultDir: SortDir = column === "signin" ? "desc" : "asc";
  const current = sorts.find((s) => s.column === column);

  if (!current) {
    return explicit ? [...sorts, { column, dir: defaultDir }] : [{ column, dir: defaultDir }];
  }
  if (current.dir === defaultDir) {
    return sorts.map((s) =>
      s.column === column ? { column, dir: defaultDir === "asc" ? "desc" : "asc" } : s,
    ) as MemberSort[];
  }
  return sorts.filter((s) => s.column !== column);
}

function SortHeader({
  column,
  label,
  sorts,
  params,
}: {
  column: MemberSortColumn;
  label: string;
  sorts: MemberSort[];
  params: MembersParams;
}) {
  const active = sorts.find((s) => s.column === column);
  const next = nextSorts(sorts, column, Boolean(params.sort));

  return (
    <th
      className="px-4 py-3 font-medium"
      aria-sort={active ? (active.dir === "asc" ? "ascending" : "descending") : undefined}
    >
      <Link
        href={membersHref(params, {
          sort: next.length > 0 ? formatMemberSorts(next) : undefined,
          page: undefined,
        })}
        scroll={false}
        className={`inline-flex items-center gap-1 hover:text-foreground ${active ? "text-foreground" : ""}`}
      >
        {label}
        <SortIcon dir={active?.dir} />
      </Link>
    </th>
  );
}

function SortIcon({ dir }: { dir?: SortDir }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-3.5"
    >
      <g className={dir === "asc" ? "text-foreground" : "opacity-30"}>
        <path d="m3 8 4-4 4 4" />
        <path d="M7 4v16" />
      </g>
      <g className={dir === "desc" ? "text-foreground" : "opacity-30"}>
        <path d="m21 16-4 4-4-4" />
        <path d="M17 20V4" />
      </g>
    </svg>
  );
}
