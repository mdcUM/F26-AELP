const TAG_COLORS = [
  "bg-pink-100 text-pink-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-emerald-100 text-emerald-800",
  "bg-sky-100 text-sky-800",
  "bg-orange-100 text-orange-800",
];

export function tagColor(id: number) {
  return TAG_COLORS[id % TAG_COLORS.length];
}
