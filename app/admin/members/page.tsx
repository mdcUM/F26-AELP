import { Suspense } from "react";
import { redirect } from "next/navigation";
import { InviteEditor } from "@/components/admin/members/invite-editor";
import { MembersFilters } from "@/components/admin/members/members-filters";
import { membersHref } from "@/components/admin/members/members-href";
import { MembersPagination } from "@/components/admin/members/members-pagination";
import { MembersTable } from "@/components/admin/members/members-table";
import { getAccess } from "@/lib/admin/access";
import {
  listMembers,
  MEMBERS_PAGE_SIZE,
  parseMemberSorts,
  type MemberFilters,
} from "@/lib/admin/members";
import { PERMISSION_GROUPS, type Page } from "@/lib/admin/permissions";

type SearchParams = {
  q?: string;
  page?: string;
  sort?: string;
  role?: string;
  status?: string;
  access?: string;
};
type Props = { searchParams: Promise<SearchParams> };

export default function MembersPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading members...</p>}>
      <Members searchParams={searchParams} />
    </Suspense>
  );
}

async function Members({ searchParams }: Props) {
  const access = await getAccess();
  if (!access?.can("members.view")) redirect("/admin/no-access");

  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const sorts = parseMemberSorts(params.sort);
  const filters: MemberFilters = {
    q: params.q,
    role: params.role === "owner" || params.role === "editor" ? params.role : undefined,
    status: params.status === "active" || params.status === "pending" ? params.status : undefined,
    access: PERMISSION_GROUPS.some((g) => g.page === params.access)
      ? (params.access as Page)
      : undefined,
  };

  const { rows, total } = await listMembers({ filters, page, sorts });
  if (rows.length === 0 && total > 0) redirect(membersHref(params, { page: undefined }));

  const filtered = Object.values(filters).some((value) => value !== undefined && value !== "");
  const canManage = access.can("members.manage");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Members
            <span className="ml-3 font-normal text-muted-foreground">{total}</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Everyone who can sign in to the admin side. Invite editors and choose what each one can
            see and change.
          </p>
        </div>
        {canManage && <InviteEditor />}
      </div>
      <MembersFilters />
      <div className="overflow-hidden rounded-xl border bg-card">
        <MembersTable
          members={rows}
          filtered={filtered}
          sorts={sorts}
          params={params}
          viewerId={access.user.id}
          canManage={canManage}
          canTransfer={access.role === "owner"}
        />
      </div>
      <MembersPagination page={page} pageSize={MEMBERS_PAGE_SIZE} total={total} params={params} />
    </div>
  );
}
