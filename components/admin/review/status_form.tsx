"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setStatus, updateNotes } from "@/components/admin/review/actions";
import { useState } from "react";

const labels: Record<string, string> = {
  new: "New",
  "follow-up": "Follow up",
  reviewed: "Reviewed",
  spam: "Spam",
};
const label = "mb-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground";

export function StatusForm({
  id,
  currentStatus,
  currentNotes,
  tab,
}: {
  id: string;
  currentStatus: string;
  currentNotes: string | null;
  tab: string;
}) {
  const router = useRouter();
  const [noteState, setNoteState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  async function saveNotes(formData: FormData) {
    const notes = (formData.get("notes") as string).trim();
    if (notes === (currentNotes ?? "")) return;

    setNoteState("saving");
    try {
        await updateNotes(id, notes || null);
    } catch {
        setNoteState("error");
        return;
    }
    setNoteState("saved");
    router.refresh();
    toast(`Notes saved`, {});
  }

  async function save(formData: FormData) {
    const status = formData.get("status") as string;
    if (status === currentStatus) return;

    try {
      await setStatus(id, status);
    } catch {
      toast.error("Couldn't update status. Try again.");
      return;
    }

    router.push(`/admin/review?status=${tab}`, { scroll: false });
    toast(`Item moved to ${labels[status]}`, {
      action: {
        label: "View",
        onClick: () => router.push(`/admin/review?status=${status}&id=${id}`),
      },
    });
  }

  return (
    <div className="flex flex-col gap-5 border-t pt-6">
      <form action={saveNotes} className="flex flex-col gap-2">
        <label htmlFor="notes" className={label}>Internal notes</label>
        <textarea
          id="notes"
          name="notes"
          rows={3}
          defaultValue={currentNotes ?? ""}
          onChange={() => setNoteState("idle")}
          className="border bg-background p-3 text-sm outline-none focus:border-foreground"
        />
        <div className="flex items-center gap-3">
          <button
            className="h-9 border border-foreground px-4 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            disabled={noteState === "saving"}
          >
            Save notes
          </button>
          {noteState === "saving" && <span className="text-xs text-muted-foreground">Saving…</span>}
          {noteState === "saved" && <span className="text-xs text-green-700">Saved</span>}
          {noteState === "error" && <span className="text-xs text-[#B92E36]">Couldn&apos;t save. Try again.</span>}
        </div>
      </form>

      <div className="grid grid-cols-2 gap-6 border-t pt-5">
        <form action={save}>
          <label htmlFor="status" className={label}>Mark as</label>
          <div className="flex gap-2">
            <select
              id="status"
              name="status"
              defaultValue={currentStatus}
              className="h-9 min-w-0 flex-1 border bg-background px-2 text-sm"
            >
              <option value="new">New</option>
              <option value="follow-up">Follow-up</option>
              <option value="reviewed">Reviewed</option>
              <option value="spam">Spam</option>
            </select>
            <button className="h-9 bg-[#B92E36] px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#A8262E]">
              Move
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}