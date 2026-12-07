import { createClient } from "@/lib/supabase/server";
import { StatusForm } from "@/components/admin/review/status_form";
import { StatusTag } from "@/components/admin/review/review-list";

const label = "mb-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground";

export async function ReviewDetails({ id, tab }: { id?: string; tab: string }) {
  if (!id) {
    return (
      <div className="border border-dashed bg-card px-6 py-16 text-center text-sm text-muted-foreground">
        Select a submission to read it.
      </div>
    );
  }

  const supabase = await createClient();
  const { data: s, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !s) {
    return (
      <div className="border border-l-[3px] border-l-[#B92E36] bg-card p-6 text-sm">
        {error ? `Couldn't load submission: ${error.message}` : "Submission not found."}
      </div>
    );
  }

  const submitted = new Date(s.created_at).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/New_York",
  });

  return (
    <div className="border border-l-[3px] border-l-[#B92E36] bg-card">
      <div className="flex items-start gap-3 border-b px-6 py-5">
        <div className="flex flex-1 flex-col gap-1">
          <p className={label}>Submitted {submitted}</p>
          <h2 className="text-xl font-semibold tracking-tight">{s.title}</h2>
        </div>
        <StatusTag status={s.status} />
      </div>

      <div className="flex flex-col gap-6 p-6">
        <div>
          <p className={label}>Content</p>
          <p className="border bg-muted/40 p-4 font-serif whitespace-pre-wrap">{s.content}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field name="Industry" value={s.industry} />
          <Field name="State" value={s.state} />
          <Field name="Timeframe" value={s.timeframe} />
          <Field name="Reporter role" value={s.reporter_role} />
        </div>

        <div className="grid grid-cols-2 gap-6 border-l-[3px] border-[#B92E36] bg-muted/40 px-4 py-3">
          <Field name="OK to follow up" value={s.follow_up_ok ? "Yes" : "No"} />
          <Field name="Contact" value={s.submitter_info} fallback="Not provided" />
        </div>

        <StatusForm key={id} id={id} currentStatus={s.status} currentNotes={s.notes} tab={tab} />
      </div>
    </div>
  );
}

function Field({
  name,
  value,
  fallback = "—",
}: {
  name: string;
  value: string | null;
  fallback?: string;
}) {
  return (
    <div>
      <p className={label}>{name}</p>
      <p className="text-sm">{value || fallback}</p>
    </div>
  );
}
