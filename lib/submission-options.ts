export const INDUSTRIES = ["Housing"] as const;
export const TIMEFRAMES = ["Within the last year"] as const;
export const REPORTER_ROLES = ["Consumer / customer"] as const;

export const STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Delaware", "District of Columbia", "Florida", "Georgia",
  "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky",
  "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota",
  "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota",
  "Ohio", "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island",
  "South Carolina", "South Dakota", "Tennessee", "Texas", "Utah", "Vermont",
  "Virginia", "Washington", "West Virginia", "Wisconsin", "Wyoming",
] as const;

export const BUILT_INS = [
  { id: "industry", label: "Industry" },
  { id: "state", label: "State" },
  { id: "timeframe", label: "Timeframe" },
  { id: "reporterRole", label: "Reporter role" },
] as const;

export type BuiltIn = (typeof BUILT_INS)[number]["id"];
export type Category = { id: string; label: string; options: string[] };
export type SubmissionOptions = Record<BuiltIn, string[]> & { categories: Category[] };

export const DEFAULT_OPTIONS: SubmissionOptions = {
  industry: [...INDUSTRIES],
  state: [...STATES],
  timeframe: [...TIMEFRAMES],
  reporterRole: [...REPORTER_ROLES],
  categories: [],
};

export const MAX_CATEGORIES = 20;
export const MAX_OPTIONS = 100;
export const MAX_LABEL = 100;

// Compare visible text without changing the spelling or joiners in stored answers.
function labelKey(label: string) {
  return label.normalize("NFKC")
    .replace(/\p{Default_Ignorable_Code_Point}/gu, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function cleanLabel(value: unknown) {
  if (typeof value !== "string") return "";
  const label = value.trim();
  return label.length <= MAX_LABEL && !/\p{Cc}/u.test(label) && labelKey(label) ? label : "";
}

function cleanOptions(value: unknown, name: string): string[] | string {
  if (!Array.isArray(value) || !value.length || value.length > MAX_OPTIONS) {
    return `Give “${name}” between 1 and ${MAX_OPTIONS} options.`;
  }
  const options = Array.from(value, cleanLabel);
  if (options.includes("")) {
    return `Each option for “${name}” needs a name of 1–${MAX_LABEL} characters.`;
  }
  if (new Set(options.map(labelKey)).size !== options.length) {
    return `Remove duplicate options from “${name}”.`;
  }
  return options;
}

/** Used for editor drafts, untrusted action input and stored JSON. */
export function parseSubmissionOptions(value: unknown):
  | { ok: true; options: SubmissionOptions }
  | { ok: false; message: string } {
  if (!value || typeof value !== "object" || !("categories" in value) ||
      !Array.isArray(value.categories) || value.categories.length > MAX_CATEGORIES) {
    return { ok: false, message: `Use up to ${MAX_CATEGORIES} custom categories.` };
  }

  const options: SubmissionOptions = { ...DEFAULT_OPTIONS, categories: [] };
  const labels = new Set([
    "company", "description", "contact", "email", "email (optional)", "internal notes",
    "ok to follow up", "aelp can follow up with me", "what they reported", "status",
    "what did you see or experience?", "where? (state)", "when did this happen?", "you are a...",
  ]);
  for (const { id, label } of BUILT_INS) {
    const list = cleanOptions((value as Record<string, unknown>)[id], label);
    if (typeof list === "string") return { ok: false, message: list };
    options[id] = list;
    labels.add(labelKey(label));
  }

  const ids = new Set<string>();
  for (const category of value.categories) {
    const id = category?.id;
    if (typeof id !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) || ids.has(id)) {
      return { ok: false, message: "Invalid or duplicate category ID." };
    }
    ids.add(id);
    const label = cleanLabel(category.label);
    if (!label) return { ok: false, message: `Give each category a name of 1–${MAX_LABEL} characters.` };
    const normalized = labelKey(label);
    if (labels.has(normalized)) {
      return { ok: false, message: `“${label}” is already used. Choose a different name.` };
    }
    labels.add(normalized);
    const list = cleanOptions(category.options, label);
    if (typeof list === "string") return { ok: false, message: list };
    options.categories.push({ id, label, options: list });
  }
  return { ok: true, options };
}

export type CategoryAnswer = { id: string; label: string; value: string };

export function readCategoryAnswers(value: unknown): CategoryAnswer[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) =>
    typeof item?.id === "string" && typeof item.label === "string" && typeof item.value === "string"
      ? [{ id: item.id, label: item.label, value: item.value }]
      : [],
  );
}
