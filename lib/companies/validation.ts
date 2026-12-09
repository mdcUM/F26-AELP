export type CompanyInput = {
  name: string;
  summary: string;
  aelp_publications: string;
  ways_to_act: string;
  industry: string;
  headquarters: string;
  key_concerns: string;
  founded_year: string;
  antitrust_status: string;
};

export const EMPTY_COMPANY: CompanyInput = {
  name: "",
  summary: "",
  aelp_publications: "",
  ways_to_act: "",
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
  return errors;
}