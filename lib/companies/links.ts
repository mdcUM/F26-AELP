import { isValidUrl } from "@/lib/utils";

export type CompanyLink = { title: string; url: string };

/** A link being edited. The key keeps its row steady while the list is reordered. */
export type LinkDraft = CompanyLink & { key: string };

export const LINK_TITLE_MAX = 100;

/** "economicliberties.us/report" is fine to type; it's saved with https:// in front. */
export function normalizeUrl(value: string) {
  const url = value.trim();
  return url && !/^[a-z][a-z0-9+.-]*:/i.test(url) ? `https://${url}` : url;
}

/** Tidies links for saving and drops rows that were left empty. */
export function cleanLinks<T extends CompanyLink>(links: T[]): T[] {
  return links
    .map((link) => ({ ...link, title: link.title.trim(), url: normalizeUrl(link.url) }))
    .filter((link) => link.title || link.url);
}

export function linkErrors({ title, url }: CompanyLink): { title?: string; url?: string } {
  const errors: { title?: string; url?: string } = {};
  if (!title.trim() && !url.trim()) return errors;
  if (!title.trim()) errors.title = "Add a title.";
  else if (title.trim().length > LINK_TITLE_MAX) {
    errors.title = `Keep it to ${LINK_TITLE_MAX} characters or fewer.`;
  }
  if (!url.trim()) errors.url = "Add a link.";
  else if (!isValidUrl(normalizeUrl(url))) errors.url = "Enter a web address, like economicliberties.us.";
  return errors;
}

export function hasLinkErrors(links: CompanyLink[]) {
  return links.some((link) => Object.keys(linkErrors(link)).length > 0);
}

/** Links as stored in the database, skipping anything that isn't a usable link. */
export function readLinks(value: unknown): CompanyLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((link) =>
    typeof link?.title === "string" && typeof link?.url === "string" && isValidUrl(link.url)
      ? [{ title: link.title, url: link.url }]
      : [],
  );
}

export function linkSite(url: string) {
  return new URL(url).hostname.replace(/^www\./, "");
}
