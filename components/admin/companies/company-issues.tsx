import { Input } from "@/components/ui/input";
import { CompanySection } from "@/components/admin/companies/company-section";
import { tagColor } from "@/lib/entries/tag-colors";
import type { CompanyIssue } from "@/lib/companies/profile";

export function CompanyIssues({
  name,
  issues,
  notes,
  enabled,
  isNew = false,
  onChange,
}: {
  name: string;
  issues: CompanyIssue[];
  notes: Record<number, string>;
  enabled: boolean;
  /** The company hasn't been added yet, so it can't have tagged entries. */
  isNew?: boolean;
  onChange: (tagId: number, note: string) => void;
}) {
  return (
    <CompanySection
      id="issues"
      title="Issues"
      description={`Tags come from ${name || "this company"}'s entries. Add an optional note to explain each issue.`}
    >
      {issues.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {isNew
            ? "Issues show up here once the company is added and its entries are tagged."
            : "No tagged entries yet."}
        </p>
      ) : (
        <ul className="flex flex-col gap-5">
          {issues.map((issue) => (
            <li key={issue.id} className="grid items-start gap-3 sm:grid-cols-[12rem_minmax(0,1fr)]">
              <div className="flex flex-col items-start gap-1.5 sm:pt-7">
                <span className={`px-2 py-0.5 text-xs font-medium ${tagColor(issue.id)}`}>
                  {issue.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  {issue.count} {issue.count === 1 ? "entry" : "entries"}
                </span>
              </div>
              <div className="grid gap-2">
                <label htmlFor={`issue-note-${issue.id}`} className="text-sm font-medium">
                  Profile note (optional)
                </label>
                <Input
                  id={`issue-note-${issue.id}`}
                  value={notes[issue.id] ?? ""}
                  disabled={!enabled}
                  onChange={(e) => onChange(issue.id, e.target.value)}
                  className="h-10"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
      {!enabled && issues.length > 0 && (
        <p className="mt-4 text-xs text-muted-foreground">
          Profile notes can be edited once the database is set up to store them.
        </p>
      )}
    </CompanySection>
  );
}
