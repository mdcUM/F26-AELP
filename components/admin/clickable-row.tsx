"use client";

import { useRouter } from "next/navigation";

/** A table row that opens its record when clicked anywhere that isn't a control of its own. */
export function ClickableRow({ href, children }: { href: string; children: React.ReactNode }) {
  const router = useRouter();

  function handleClick(e: React.MouseEvent<HTMLTableRowElement>) {
    const target = e.target as Element;
    // Dialogs opened from a row sit elsewhere on the page, but React still reports their clicks here.
    if (!e.currentTarget.contains(target)) return;
    if (target.closest("a, button, input, label, [data-row-control]")) return;
    // Dragging to select text ends in a click too.
    if (window.getSelection()?.toString()) return;
    if (e.metaKey || e.ctrlKey) window.open(href, "_blank", "noopener");
    else router.push(href);
  }

  return (
    <tr
      onClick={handleClick}
      className="cursor-pointer border-b transition-colors last:border-0 hover:bg-muted/30"
    >
      {children}
    </tr>
  );
}
