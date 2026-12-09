export type EntriesParams = Record<string, string | undefined>;

export function entriesHref(params: EntriesParams, changes: EntriesParams) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...changes })) {
    if (value) qs.set(key, value);
  }
  const s = qs.toString();
  return s ? `/admin/entries?${s}` : "/admin/entries";
}
