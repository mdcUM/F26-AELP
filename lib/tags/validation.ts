export const TAG_NAME_MAX = 50;

export function slugifyTag(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function validateTagName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Name is required.";
  if (trimmed.length > TAG_NAME_MAX) return `Name must be ${TAG_NAME_MAX} characters or fewer.`;
  if (!slugifyTag(trimmed)) return "Name needs at least one letter or number.";
  return null;
}
