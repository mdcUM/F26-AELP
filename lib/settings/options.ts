export const SETTING_GROUPS = [
  {
    id: "form",
    title: "Questionnaire",
    description: "Questions on the public report form. A hidden question isn't asked or required.",
    href: "/submit",
    linkLabel: "View form",
    note: "Company and “What did you see or experience?” are always shown, since every report needs them.",
    options: [
      { key: "form.industry", label: "Industry" },
      { key: "form.state", label: "State", hint: "“Where?”" },
      { key: "form.timeframe", label: "Timeframe", hint: "“When did this happen?”" },
      { key: "form.reporterRole", label: "Reporter role", hint: "“You are a...”" },
      {
        key: "form.contact",
        label: "Contact",
        hint: "Email and permission to follow up. Without it, every report is anonymous.",
      },
    ],
  },
  {
    id: "articles",
    title: "Article filters",
    description: "Filters above the article list. Tags, date, and source also appear on company pages.",
    href: "/",
    linkLabel: "View articles",
    options: [
      { key: "articles.company", label: "Company" },
      { key: "articles.industry", label: "Industry" },
      { key: "articles.tags", label: "Tags" },
      { key: "articles.date", label: "Date" },
      { key: "articles.source", label: "Source" },
    ],
  },
  {
    id: "companies",
    title: "Company filters",
    description: "Filters above the company list.",
    href: "/?tab=companies",
    linkLabel: "View companies",
    options: [
      { key: "companies.industry", label: "Industry" },
      { key: "companies.tags", label: "Tags" },
      { key: "companies.date", label: "Latest article" },
    ],
  },
] as const;

export type HiddenKey = (typeof SETTING_GROUPS)[number]["options"][number]["key"];

const ALL_KEYS: HiddenKey[] = SETTING_GROUPS.flatMap((group) => group.options.map((o) => o.key));

/** Keeps only settings that still exist, in a fixed order. */
export function cleanHidden(value: unknown): HiddenKey[] {
  return Array.isArray(value) ? ALL_KEYS.filter((key) => value.includes(key)) : [];
}
