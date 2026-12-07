export type MembersParams = Record<string, string | undefined>;

export function membersHref(params: MembersParams, changes: MembersParams) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...changes })) {
    if (value) qs.set(key, value);
  }
  const s = qs.toString();
  return s ? `/admin/members?${s}` : "/admin/members";
}
