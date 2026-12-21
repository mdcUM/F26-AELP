"use client";

import { useState } from "react";
import { updateNotes } from "@/components/admin/review/actions";
import { Button } from "@/components/ui/button";

export function ReviewNotes({ id, initialNotes }: { id: number; initialNotes: string }) {
  const [saved, setSaved] = useState(initialNotes);
  const [notes, setNotes] = useState(initialNotes);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = notes.trim();
    setState("saving");
    setError("");
    try {
      const result = await updateNotes(id, value || null);
      if (!result.ok) {
        setError(result.message);
        setState("idle");
        return;
      }
      setSaved(value);
      setState("saved");
    } catch {
      setError("Couldn't save. Try again.");
      setState("idle");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2">
      <label
        htmlFor="notes"
        className="text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase"
      >
        Internal notes
      </label>
      <textarea
        id="notes"
        rows={3}
        value={notes}
        onChange={(e) => {
          setNotes(e.target.value);
          setState("idle");
        }}
        className="border bg-background p-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      <div className="flex items-center gap-3">
        <Button
          type="submit"
          variant="outline"
          disabled={state === "saving" || notes.trim() === saved}
        >
          {state === "saving" ? "Saving..." : "Save notes"}
        </Button>
        {state === "saved" && (
          <span role="status" className="text-xs text-muted-foreground">
            Saved
          </span>
        )}
        {error && (
          <span role="alert" className="text-xs text-[#B92E36]">
            {error}
          </span>
        )}
      </div>
    </form>
  );
}
