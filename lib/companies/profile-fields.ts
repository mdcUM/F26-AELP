export type ProfileField = "summary" | "publication_links";

export const PROFILE_FIELD_LABELS: Record<ProfileField, string> = {
  summary: "Intro",
  publication_links: "AELP publications",
};

/** Which parts of the public profile still need filling in. */
export function missingFields(company: {
  summary: string | null;
  publication_links: unknown[];
}): ProfileField[] {
  const missing: ProfileField[] = [];
  if (!company.summary?.trim()) missing.push("summary");
  if (company.publication_links.length === 0) missing.push("publication_links");
  return missing;
}
