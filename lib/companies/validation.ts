import { hasLinkErrors, type CompanyLink } from "@/lib/companies/links";

export type CompanyInput = {
  name: string;
  summary: string;
  publication_links: CompanyLink[];
  action_links: CompanyLink[];
  industry: string;
  headquarters: string;
  key_concerns: string;
  founded_year: string;
  antitrust_status: string;
};

export const EMPTY_COMPANY: CompanyInput = {
  name: "",
  summary: "",
  publication_links: [],
  action_links: [],
  industry: "",
  headquarters: "",
  key_concerns: "",
  founded_year: "",
  antitrust_status: "",
};

export type CompanyErrors = Partial<Record<keyof CompanyInput, string>>;

export function validateCompany(input: CompanyInput): CompanyErrors {
  const errors: CompanyErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = "Name is required.";
  else if (name.length > 200) errors.name = "Name must be 200 characters or fewer.";

  const year = input.founded_year.trim();
  if (year && (!/^\d{4}$/.test(year) || +year < 1600 || +year > new Date().getFullYear())) {
    errors.founded_year = "Enter a four-digit year, like 1976.";
  }
  if (hasLinkErrors(input.publication_links)) errors.publication_links = "Check these links.";
  if (hasLinkErrors(input.action_links)) errors.action_links = "Check these links.";
  return errors;
}