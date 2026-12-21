/** Eight soft colors, then eight strong ones. */
export const DEFAULT_TAG_COLORS = [
  "#fce7f3",
  "#fef3c7",
  "#ede9fe",
  "#d1fae5",
  "#e0f2fe",
  "#ffedd5",
  "#fee2e2",
  "#e2e8f0",
  "#be185d",
  "#fbbf24",
  "#6d28d9",
  "#047857",
  "#0369a1",
  "#c2410c",
  "#b91c1c",
  "#334155",
];

/** "ABC", "#abc" and "#AABBCC" all become "#aabbcc"; null when it isn't a hex color. */
export function normalizeHex(value: string): string | null {
  const hex = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3}$/.test(hex)) return `#${[...hex].map((c) => c + c).join("")}`;
  return null;
}

/** Tags made before colors could be picked keep the color they always had, based on their id. */
export function tagColor(tag: { id: number; color?: string | null }) {
  return (tag.color && normalizeHex(tag.color)) || DEFAULT_TAG_COLORS[tag.id % 6];
}

/** The defaults, then every other color in use, so a custom color can be picked again. */
export function tagPalette(used: string[]) {
  return [...new Set([...DEFAULT_TAG_COLORS, ...used])];
}

function channels(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

// WCAG relative luminance and contrast.
function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number[], b: number[]) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** White text where it's readable, otherwise a dark shade of the same color. */
export function textColorOn(hex: string) {
  const background = channels(hex);
  if (contrast([255, 255, 255], background) >= 4.5) return "#ffffff";
  for (let keep = 0.6; keep > 0; keep -= 0.1) {
    const text = background.map((c) => Math.round(c * keep));
    if (contrast(text, background) >= 7) return `rgb(${text.join(" ")})`;
  }
  return "#000000";
}

export function tagStyle(tag: { id: number; color?: string | null }) {
  const backgroundColor = tagColor(tag);
  return { backgroundColor, color: textColorOn(backgroundColor) };
}
