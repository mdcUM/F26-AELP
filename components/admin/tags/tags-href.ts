export type TagsParams = Record<string, string | undefined>;

export function tagsHref(params: TagsParams, changes: TagsParams) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...changes })) {
    if (value) qs.set(key, value);
  }
  const s = qs.toString();
  return s ? `/admin/tags?${s}` : "/admin/tags";
}
