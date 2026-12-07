export type CompaniesParams = Record<string, string | undefined>;

export function companiesHref(params: CompaniesParams, changes: CompaniesParams) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...params, ...changes })) {
    if (value) qs.set(key, value);
  }
  const s = qs.toString();
  return s ? `/admin/companies?${s}` : "/admin/companies";
}
