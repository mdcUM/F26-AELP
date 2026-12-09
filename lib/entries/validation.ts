import { hasLinkErrors } from "@/lib/companies/links";
import type { EntryInput, EntryStatus } from "@/lib/types";
import { isValidUrl } from "@/lib/utils";

export type EntryErrors = Partial<Record<keyof EntryInput, string>>;

export function validateEntry(input: EntryInput, status: EntryStatus) {
  const errors: EntryErrors = {};
  const publishing = status === "published";

  if (!input.headline.trim()) errors.headline = "Add a headline.";

  if (publishing && !input.summary.trim()) errors.summary = "Add a summary.";

  const sourceLink = input.source_link.trim();
  if (sourceLink && !isValidUrl(sourceLink)) {
    errors.source_link = "Use a full link starting with http:// or https://.";
  } else if (publishing && !sourceLink) {
    errors.source_link = "Add a link to the article.";
  }

  if (hasLinkErrors(input.related_links)) errors.related_links = "Check these links.";

  if (publishing) {
    if (!input.date) errors.date = "Add the date.";
    if (input.company_id === null) errors.company_id = "Pick a company.";
  }

  return errors;
}
