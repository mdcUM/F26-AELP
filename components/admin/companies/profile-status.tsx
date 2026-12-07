import { PROFILE_FIELD_LABELS, type ProfileField } from "@/lib/companies/profile-fields";

export function ProfileStatus({ missing }: { missing: ProfileField[] }) {
  const complete = missing.length === 0;
  return (
    <span
      title={complete ? undefined : `Missing: ${missing.map((f) => PROFILE_FIELD_LABELS[f]).join(", ")}`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        complete
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-amber-200 bg-amber-50 text-amber-700"
      }`}
    >
      <span className={`size-1.5 rounded-full ${complete ? "bg-emerald-500" : "bg-amber-500"}`} />
      {complete ? "Complete" : `Incomplete (${missing.length})`}
    </span>
  );
}
