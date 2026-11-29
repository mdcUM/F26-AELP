import { createClient } from "@/lib/supabase/server";
import { StatusForm } from "@/components/admin/review/status_form";
import { Badge } from "@/components/ui/badge"; // NEW

const label = "mb-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground"; // NEW

export async function ReviewDetails({ id, tab }: { id?: string; tab: string }) {
  if (!id) {
    return;
  }

  const supabase = await createClient();
  const { data: s, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return <p>Error: {error.message}</p>;
  if (!s) return <p>Submission not found.</p>;

  // NEW: readable date, in East Coast time
  const submitted = new Date(s.created_at).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/New_York",
  });

  return (
    <div className="border">
      <div className="bg-[#c41f2c] px-6 py-5 text-white">
        <div className="flex items-start gap-3">
          <h2 className="flex-1 text-xl font-medium">{s.title}</h2>
          <Badge className="rounded-[1px] bg-[#141A2E] uppercase text-white">{s.status}</Badge>
        </div>
        <p className="mt-2 text-xs text-white/80">Submitted {submitted}</p>
      </div>

      <div className="flex flex-col gap-6 p-6">
        <div>
          <p className={label}>Content</p>
          <p className="border bg-muted/40 p-4 font-serif">{s.content}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div><p className={label}>Industry</p><p>{s.industry || "—"}</p></div>
          <div><p className={label}>State</p><p>{s.state || "—"}</p></div>
          <div><p className={label}>Timeframe</p><p>{s.timeframe || "—"}</p></div>
          <div><p className={label}>Reporter role</p><p>{s.reporter_role || "—"}</p></div>
        </div>

        <div className="grid grid-cols-2 gap-6 border-l-[3px] border-[#c41f2c] bg-muted/40 px-4 py-3">
          <div><p className={label}>OK to follow up</p><p>{s.follow_up_ok ? "Yes" : "No"}</p></div>
          <div><p className={label}>Contact</p><p>{s.submitter_info || "Not provided"}</p></div>
        </div>

        <StatusForm key={id} id={id} currentStatus={s.status} currentNotes={s.notes} tab={tab} />
      </div>
    </div>
  );
}